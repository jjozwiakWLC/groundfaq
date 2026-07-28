import { and, cosineDistance, desc, eq, isNotNull, sql } from "drizzle-orm";
import { chunks, documents } from "@groundfaq/db";
import { db } from "../db";
import type { LlmProvider } from "../llm/provider";

export type HybridSearchChunk = {
  id: string;
  sourceId: string;
  documentId: string;
  title: string;
  url: string | null;
  content: string;
  locator: string;
  trustLevel: string;
  /** Blended `0.6*vector + 0.4*fts` score (see normalization notes below). */
  score: number;
  vectorScore: number | null;
  ftsScore: number | null;
};

export type HybridSearchParams = {
  tenantId: string;
  agentId: string;
  query: string;
  provider: Pick<LlmProvider, "embed">;
  /** Per-branch (vector / FTS) candidate pool size before merging. Defaults to 20. */
  candidateLimit?: number;
  /** Final merged result size. Defaults to 8. */
  resultLimit?: number;
};

const DEFAULT_CANDIDATE_LIMIT = 20;
const DEFAULT_RESULT_LIMIT = 8;
const VECTOR_WEIGHT = 0.6;
const FTS_WEIGHT = 0.4;

type CandidateRow = {
  id: string;
  sourceId: string;
  documentId: string;
  content: string;
  locator: string;
  trustLevel: string;
  title: string;
  url: string | null;
};

/**
 * Hybrid retrieval scoped to a single tenant+agent: merges pgvector cosine
 * similarity (top `candidateLimit`) with Postgres full-text search (top
 * `candidateLimit`) by chunk id, and blends `0.6*vector + 0.4*fts`.
 *
 * Normalization is intentionally *not* relative to the returned candidate
 * pool (e.g. min-max against the top result) — that would map even a
 * uniformly irrelevant pool's best match to a near-perfect score, defeating
 * `assessSufficiency`'s absolute thresholds and always looking "confirmed".
 * Instead each branch is normalized independently against a fixed scale:
 * cosine similarity is already ~[0,1] for positively-correlated text
 * embeddings (clamped defensively), and `ts_rank` — unbounded in theory but
 * small in practice for short chunks — is clamped to [0,1] so a handful of
 * matched terms nudges the blended score without ever dominating it.
 */
export async function hybridSearch(params: HybridSearchParams): Promise<HybridSearchChunk[]> {
  const {
    tenantId,
    agentId,
    query,
    provider,
    candidateLimit = DEFAULT_CANDIDATE_LIMIT,
    resultLimit = DEFAULT_RESULT_LIMIT,
  } = params;

  const trimmedQuery = query.trim();
  if (!trimmedQuery) return [];

  const candidates = new Map<string, HybridSearchChunk>();

  const [queryEmbedding] = await provider.embed([trimmedQuery]);
  if (queryEmbedding) {
    const distanceExpr = cosineDistance(chunks.embedding, queryEmbedding);
    const vectorRows = await db
      .select({
        id: chunks.id,
        sourceId: chunks.sourceId,
        documentId: chunks.documentId,
        content: chunks.content,
        locator: chunks.locator,
        trustLevel: chunks.trustLevel,
        title: documents.title,
        url: documents.url,
        distance: distanceExpr,
      })
      .from(chunks)
      .innerJoin(documents, eq(documents.id, chunks.documentId))
      .where(
        and(eq(chunks.tenantId, tenantId), eq(chunks.agentId, agentId), isNotNull(chunks.embedding))
      )
      .orderBy(distanceExpr)
      .limit(candidateLimit);

    for (const row of vectorRows as (CandidateRow & { distance: unknown })[]) {
      const similarity = Math.max(0, Math.min(1, 1 - Number(row.distance)));
      candidates.set(row.id, {
        id: row.id,
        sourceId: row.sourceId,
        documentId: row.documentId,
        content: row.content,
        locator: row.locator,
        trustLevel: row.trustLevel,
        title: row.title,
        url: row.url,
        vectorScore: similarity,
        ftsScore: null,
        // Vector-only until FTS merges — use full similarity so OpenAI cosine
        // scores (~0.3–0.7 for related text) can pass sufficiency gates.
        score: similarity,
      });
    }
  }

  const ftsVector = sql`coalesce(${chunks.fts}, to_tsvector('english', ${chunks.content}))`;
  // websearch_to_tsquery is more forgiving than plainto (OR-ish / quoted phrases)
  const ftsQuery = sql`websearch_to_tsquery('english', ${trimmedQuery})`;
  const rankExpr = sql<number>`ts_rank(${ftsVector}, ${ftsQuery})`;

  const ftsRows = await db
    .select({
      id: chunks.id,
      sourceId: chunks.sourceId,
      documentId: chunks.documentId,
      content: chunks.content,
      locator: chunks.locator,
      trustLevel: chunks.trustLevel,
      title: documents.title,
      url: documents.url,
      rank: rankExpr,
    })
    .from(chunks)
    .innerJoin(documents, eq(documents.id, chunks.documentId))
    .where(
      and(
        eq(chunks.tenantId, tenantId),
        eq(chunks.agentId, agentId),
        sql`${ftsVector} @@ ${ftsQuery}`
      )
    )
    .orderBy(desc(rankExpr))
    .limit(candidateLimit);

  for (const row of ftsRows) {
    const normalized = Math.max(0, Math.min(1, Number(row.rank)));
    const existing = candidates.get(row.id);
    if (existing) {
      existing.ftsScore = normalized;
      existing.score = (existing.vectorScore ?? 0) * VECTOR_WEIGHT + normalized * FTS_WEIGHT;
    } else {
      // FTS-only chunks (no embedding yet): use full FTS rank so demo/seed
      // and freshly ingested docs can still pass sufficiency thresholds.
      candidates.set(row.id, {
        id: row.id,
        sourceId: row.sourceId,
        documentId: row.documentId,
        content: row.content,
        locator: row.locator,
        trustLevel: row.trustLevel,
        title: row.title,
        url: row.url,
        vectorScore: null,
        ftsScore: normalized,
        score: normalized,
      });
    }
  }

  return Array.from(candidates.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, resultLimit);
}
