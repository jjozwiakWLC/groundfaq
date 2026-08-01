"use server";

import { createHash } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { chunkText } from "@groundfaq/answer-engine";
import { chunks, documents, knowledgeGaps, sources } from "@groundfaq/db";
import { client, db } from "@/lib/db";
import { getDashboardContext } from "@/lib/dashboard-context";
import { createLlmProvider } from "@/lib/llm/provider";
import { hybridSearch } from "@/lib/rag/hybrid-search";

const MAX_QUESTION_CHARS = 300;
const MAX_ANSWER_CHARS = 4000;
const CHUNK_MAX_CHARS = 1000;
const CHUNK_OVERLAP = 100;

export type DraftGapAnswerResult =
  | { ok: true; question: string; draft: string; hadContext: boolean }
  | { ok: false; error: string };

export type PublishGapAnswerResult = { ok: true } | { ok: false; error: string };

function sha256Hex(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

function sampleList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((q): q is string => typeof q === "string");
}

async function findOwnedGap(gapId: string) {
  const ctx = await getDashboardContext();
  if (!ctx) return null;

  const [gap] = await db
    .select()
    .from(knowledgeGaps)
    .where(
      and(
        eq(knowledgeGaps.id, gapId),
        eq(knowledgeGaps.tenantId, ctx.tenantId),
        eq(knowledgeGaps.agentId, ctx.agentId)
      )
    )
    .limit(1);

  return gap ? { ctx, gap } : null;
}

/**
 * Drafts an FAQ answer for a knowledge gap using the tenant's existing
 * indexed content as context. The draft is a starting point the owner edits
 * before publishing — it is never shown to visitors directly.
 */
export async function draftGapAnswer(gapId: string): Promise<DraftGapAnswerResult> {
  if (!gapId || typeof gapId !== "string") {
    return { ok: false, error: "invalid_id" };
  }

  const owned = await findOwnedGap(gapId);
  if (!owned) {
    return { ok: false, error: "not_found" };
  }

  const samples = sampleList(owned.gap.sampleQuestions);
  const question = (samples[samples.length - 1] ?? owned.gap.intentKey).slice(
    0,
    MAX_QUESTION_CHARS
  );

  const provider = createLlmProvider();

  let context: Awaited<ReturnType<typeof hybridSearch>> = [];
  try {
    context = await hybridSearch({
      tenantId: owned.ctx.tenantId,
      agentId: owned.ctx.agentId,
      query: question,
      provider,
      resultLimit: 6,
    });
  } catch {
    // Retrieval is best-effort; the LLM can still produce an editable template.
  }

  const contextBlock = context
    .map((c, i) => `[${i + 1}] ${c.title}\n${c.content}`)
    .join("\n\n")
    .slice(0, 8000);

  const system = [
    "You help a business owner write an FAQ answer for their website chat widget.",
    "Write in the second person to the visitor ('you'), plainly and concretely, 2-5 sentences.",
    "Use ONLY facts present in the provided context. Where a required fact is missing",
    "(price, timeframe, policy detail), insert a [FILL IN: ...] placeholder instead of inventing it.",
    "Return only the answer text — no headings, no preamble, no markdown.",
  ].join(" ");

  const user = contextBlock
    ? `Visitor question: ${question}\n\nContext from the business's indexed sources:\n\n${contextBlock}`
    : `Visitor question: ${question}\n\nNo relevant indexed content was found. Draft a short answer template with [FILL IN: ...] placeholders for the facts the owner must supply.`;

  let draft: string;
  try {
    draft = await provider.complete({ system, user });
  } catch {
    return { ok: false, error: "llm_unavailable" };
  }

  if (!draft.trim()) {
    return { ok: false, error: "empty_draft" };
  }

  return {
    ok: true,
    question,
    draft: draft.trim().slice(0, MAX_ANSWER_CHARS),
    hadContext: context.length > 0,
  };
}

/**
 * Publishes an owner-approved Q&A pair as a first-class knowledge source:
 * inserts a ready `qa` source with one document, embeds the chunks so the
 * widget can answer immediately, and marks the gap resolved.
 */
export async function publishGapAnswer(input: {
  gapId: string;
  question: string;
  answer: string;
  locale?: string;
}): Promise<PublishGapAnswerResult> {
  const gapId = typeof input.gapId === "string" ? input.gapId : "";
  const question = typeof input.question === "string" ? input.question.trim() : "";
  const answer = typeof input.answer === "string" ? input.answer.trim() : "";
  const locale = input.locale ?? "en";

  if (!gapId) return { ok: false, error: "invalid_id" };
  if (!question || question.length > MAX_QUESTION_CHARS) {
    return { ok: false, error: "invalid_question" };
  }
  if (!answer || answer.length > MAX_ANSWER_CHARS) {
    return { ok: false, error: "invalid_answer" };
  }

  const owned = await findOwnedGap(gapId);
  if (!owned) {
    return { ok: false, error: "not_found" };
  }

  const { ctx } = owned;
  const text = `Q: ${question}\nA: ${answer}`.replace(/\s+/g, " ").trim();
  const contentHash = sha256Hex(text);

  const [source] = await db
    .insert(sources)
    .values({
      tenantId: ctx.tenantId,
      agentId: ctx.agentId,
      type: "qa",
      filename: question.slice(0, 200),
      status: "ready",
    })
    .returning();

  const [document] = await db
    .insert(documents)
    .values({
      tenantId: ctx.tenantId,
      agentId: ctx.agentId,
      sourceId: source.id,
      title: question.slice(0, 500),
      contentHash,
      // Owner-authored answers outrank crawled content.
      trustLevel: "high",
      language: "en",
    })
    .returning();

  const pieces = chunkText(text, { maxChars: CHUNK_MAX_CHARS, overlap: CHUNK_OVERLAP });
  if (pieces.length === 0) {
    return { ok: false, error: "empty_content" };
  }

  // Embed synchronously so the widget can answer this question immediately.
  // On failure the chunks still land with FTS coverage (embedding stays null).
  let embeddings: number[][] = [];
  try {
    embeddings = await createLlmProvider().embed(pieces.map((p) => p.content));
  } catch {
    embeddings = [];
  }

  await db.insert(chunks).values(
    pieces.map((piece, i) => ({
      tenantId: ctx.tenantId,
      agentId: ctx.agentId,
      sourceId: source.id,
      documentId: document.id,
      content: piece.content,
      contentHash: sha256Hex(piece.content),
      locator: `offset:${piece.start}-${piece.end}`,
      language: "en",
      trustLevel: "high",
      embedding: embeddings[i] ?? null,
    }))
  );

  // `fts` (tsvector) has no drizzle write representation — populate via raw SQL.
  await client`
    update chunks set fts = to_tsvector('english', content)
    where document_id = ${document.id} and fts is null
  `;

  await db
    .update(knowledgeGaps)
    .set({ resolvedAt: new Date(), updatedAt: new Date() })
    .where(eq(knowledgeGaps.id, gapId));

  revalidatePath(`/${locale}/dashboard/gaps`);
  revalidatePath(`/${locale}/dashboard/sources`);
  return { ok: true };
}
