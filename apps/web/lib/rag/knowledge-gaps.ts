import { and, eq } from "drizzle-orm";
import { knowledgeGaps } from "@groundfaq/db";
import { db } from "../db";

const MAX_SAMPLE_QUESTIONS = 5;
const INTENT_KEY_MAX_LENGTH = 80;

/** Lowercased, whitespace-collapsed, truncated slug used to group similar unanswered questions. */
export function slugifyIntent(message: string): string {
  return message.trim().toLowerCase().replace(/\s+/g, " ").slice(0, INTENT_KEY_MAX_LENGTH);
}

export type RecordKnowledgeGapResult = {
  isNew: boolean;
  intentKey: string;
  count: number;
};

/**
 * Upserts a `knowledge_gaps` row for an `unknown`-status answer, grouped by a
 * simple intent-key slug of the question. Tries an atomic insert first (the
 * common case: a brand-new gap); on conflict, locks the existing row inside
 * a transaction to increment `count` and append a bounded sample of the
 * original questions without losing concurrent writers.
 */
export async function recordKnowledgeGap(params: {
  tenantId: string;
  agentId: string;
  message: string;
}): Promise<RecordKnowledgeGapResult | null> {
  const { tenantId, agentId, message } = params;
  const intentKey = slugifyIntent(message);
  if (!intentKey) return null;

  const [inserted] = await db
    .insert(knowledgeGaps)
    .values({ tenantId, agentId, intentKey, count: 1, sampleQuestions: [message] })
    .onConflictDoNothing({
      target: [knowledgeGaps.tenantId, knowledgeGaps.agentId, knowledgeGaps.intentKey],
    })
    .returning();

  if (inserted) {
    return { isNew: true, intentKey, count: inserted.count };
  }

  const updated = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(knowledgeGaps)
      .where(
        and(
          eq(knowledgeGaps.tenantId, tenantId),
          eq(knowledgeGaps.agentId, agentId),
          eq(knowledgeGaps.intentKey, intentKey)
        )
      )
      .for("update")
      .limit(1);

    if (!existing) {
      const [row] = await tx
        .insert(knowledgeGaps)
        .values({ tenantId, agentId, intentKey, count: 1, sampleQuestions: [message] })
        .returning();
      return row ? { isNew: true as const, intentKey, count: row.count } : null;
    }

    const priorSamples = Array.isArray(existing.sampleQuestions)
      ? (existing.sampleQuestions as unknown[]).filter((q): q is string => typeof q === "string")
      : [];
    const sampleQuestions = [...priorSamples, message].slice(-MAX_SAMPLE_QUESTIONS);

    const [row] = await tx
      .update(knowledgeGaps)
      .set({
        count: existing.count + 1,
        sampleQuestions,
        updatedAt: new Date(),
        resolvedAt: null,
      })
      .where(eq(knowledgeGaps.id, existing.id))
      .returning();

    return row ? { isNew: false as const, intentKey, count: row.count } : null;
  });

  return updated;
}
