import { eq } from "drizzle-orm";
import { chunks, documents } from "@groundfaq/db";
import { chunkText } from "@groundfaq/answer-engine";
import { client, db } from "../db";
import { sha256Hex } from "./hash";

const CHUNK_MAX_CHARS = 1000;
const CHUNK_OVERLAP = 100;

export type IngestDocumentInput = {
  tenantId: string;
  agentId: string;
  sourceId: string;
  title: string;
  url?: string | null;
  text: string;
  language?: string;
  trustLevel?: string;
};

export type IngestDocumentResult = {
  documentId: string;
  /** false when this exact content (by hash) was already ingested for this source. */
  isNew: boolean;
  chunkCount: number;
};

/**
 * Upserts a `documents` row keyed on `(source_id, content_hash)` and, only
 * when the content is genuinely new, chunks it (via the shared
 * `@groundfaq/answer-engine` chunker) and inserts `chunks` rows (without
 * embeddings — that's the embed worker's job). Returns null for
 * empty/whitespace-only text.
 */
export async function ingestDocument(input: IngestDocumentInput): Promise<IngestDocumentResult | null> {
  const cleaned = input.text.replace(/\s+/g, " ").trim();
  if (!cleaned) return null;

  const contentHash = sha256Hex(cleaned);
  const language = input.language ?? "en";
  const trustLevel = input.trustLevel ?? "medium";

  const [document] = await db
    .insert(documents)
    .values({
      tenantId: input.tenantId,
      agentId: input.agentId,
      sourceId: input.sourceId,
      title: input.title.slice(0, 500) || "Untitled",
      url: input.url ?? null,
      contentHash,
      trustLevel,
      language,
    })
    .onConflictDoUpdate({
      target: [documents.sourceId, documents.contentHash],
      set: { updatedAt: new Date() },
    })
    .returning();

  const [existingChunk] = await db
    .select({ id: chunks.id })
    .from(chunks)
    .where(eq(chunks.documentId, document.id))
    .limit(1);

  if (existingChunk) {
    return { documentId: document.id, isNew: false, chunkCount: 0 };
  }

  const pieces = chunkText(cleaned, { maxChars: CHUNK_MAX_CHARS, overlap: CHUNK_OVERLAP });
  if (pieces.length === 0) {
    return { documentId: document.id, isNew: true, chunkCount: 0 };
  }

  await db.insert(chunks).values(
    pieces.map((piece) => ({
      tenantId: input.tenantId,
      agentId: input.agentId,
      sourceId: input.sourceId,
      documentId: document.id,
      content: piece.content,
      contentHash: sha256Hex(piece.content),
      locator: `offset:${piece.start}-${piece.end}`,
      language,
      trustLevel,
    }))
  );

  // `fts` (tsvector) has no native drizzle-orm write representation (see the
  // `tsvector` customType comment in schema/knowledge.ts), so it's populated
  // with a raw SQL pass right after the chunk insert instead of a trigger.
  await client`
    update chunks set fts = to_tsvector('english', content)
    where document_id = ${document.id} and fts is null
  `;

  return { documentId: document.id, isNew: true, chunkCount: pieces.length };
}
