import { and, eq, isNull } from "drizzle-orm";
import OpenAI from "openai";
import { chunks } from "@groundfaq/db";
import { db } from "../db";
import {
  finalizeSourceIfFullyEmbedded,
  markJobCompleted,
  markJobFailed,
  markJobRunning,
  setSourceStatus,
} from "../lib/jobs-tracking";
import { assertJobContext, tenancyScope } from "../lib/validate-job-context";

export type EmbedJobData = {
  jobId: string;
  tenantId: string;
  agentId: string;
  sourceId: string;
  documentId: string;
};

export type EmbedResult = { embedded: number };

const EMBEDDING_MODEL = "text-embedding-3-small";
const EMBEDDING_DIMENSIONS = 1536;
const BATCH_SIZE = 100;

/**
 * Embeds every not-yet-embedded chunk for `documentId` via OpenAI
 * `text-embedding-3-small`. If `OPENAI_API_KEY` is missing this fails the
 * job loudly instead of writing fabricated vectors — grounded answers
 * depend on real embeddings, so silently faking them would be worse than
 * leaving the source stuck in `crawling`.
 */
export async function runEmbed(data: EmbedJobData): Promise<EmbedResult> {
  const { jobId, sourceId, documentId, tenantId, agentId } = data;
  const scope = tenancyScope(tenantId, agentId);

  try {
    await assertJobContext({
      jobId,
      tenantId,
      agentId,
      type: "embed",
      sourceId,
      documentId,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await markJobFailed(jobId, message, scope);
    await setSourceStatus(sourceId, "error", scope, message);
    throw err;
  }

  await markJobRunning(jobId, scope);

  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY is not configured; refusing to fabricate embeddings. Set OPENAI_API_KEY and re-enqueue this job."
      );
    }

    const pending = await db
      .select({ id: chunks.id, content: chunks.content })
      .from(chunks)
      .where(
        and(
          eq(chunks.documentId, documentId),
          eq(chunks.tenantId, tenantId),
          eq(chunks.agentId, agentId),
          isNull(chunks.embedding)
        )
      );

    const openai = new OpenAI({ apiKey });
    let embedded = 0;

    for (let i = 0; i < pending.length; i += BATCH_SIZE) {
      const batch = pending.slice(i, i + BATCH_SIZE);
      const response = await openai.embeddings.create({
        model: EMBEDDING_MODEL,
        input: batch.map((chunk) => chunk.content),
      });

      for (let j = 0; j < batch.length; j++) {
        const embedding = response.data[j]?.embedding;
        if (!embedding || embedding.length !== EMBEDDING_DIMENSIONS) {
          throw new Error(
            `Unexpected embedding shape from OpenAI for chunk ${batch[j].id} (got ${embedding?.length ?? 0} dims, expected ${EMBEDDING_DIMENSIONS})`
          );
        }
        await db
          .update(chunks)
          .set({ embedding, updatedAt: new Date() })
          .where(
            and(
              eq(chunks.id, batch[j].id),
              eq(chunks.tenantId, tenantId),
              eq(chunks.agentId, agentId)
            )
          );
        embedded += 1;
      }
    }

    await markJobCompleted(jobId, scope);
    await finalizeSourceIfFullyEmbedded(sourceId, scope);
    return { embedded };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await markJobFailed(jobId, message, scope);
    await setSourceStatus(sourceId, "error", scope, message);
    throw err;
  }
}
