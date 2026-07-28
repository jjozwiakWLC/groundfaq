import { and, eq, isNull } from "drizzle-orm";
import { chunks, jobs, sources } from "@groundfaq/db";
import { db } from "../db";
import {
  scopedJobWhere,
  scopedSourceWhere,
  type TenancyScope,
} from "./validate-job-context";

export async function markJobRunning(jobId: string, scope: TenancyScope) {
  await db
    .update(jobs)
    .set({ status: "running", updatedAt: new Date() })
    .where(scopedJobWhere(jobId, scope));
}

export async function markJobCompleted(jobId: string, scope: TenancyScope) {
  await db
    .update(jobs)
    .set({ status: "completed", updatedAt: new Date() })
    .where(scopedJobWhere(jobId, scope));
}

export async function markJobFailed(jobId: string, error: string, scope: TenancyScope) {
  await db
    .update(jobs)
    .set({ status: "failed", error, updatedAt: new Date() })
    .where(scopedJobWhere(jobId, scope));
}

/** `status` is one of `pending|crawling|ready|error` (see schema/knowledge.ts). */
export async function setSourceStatus(
  sourceId: string,
  status: string,
  scope: TenancyScope,
  errorMessage: string | null = null
) {
  await db
    .update(sources)
    .set({ status, errorMessage, updatedAt: new Date() })
    .where(scopedSourceWhere(sourceId, scope));
}

export async function markSourceCrawled(sourceId: string, scope: TenancyScope) {
  await db
    .update(sources)
    .set({ lastCrawledAt: new Date(), updatedAt: new Date() })
    .where(scopedSourceWhere(sourceId, scope));
}

/**
 * Flips a source to `ready` once every chunk belonging to it has an
 * embedding. Called both by the embed worker (after each document's batch
 * finishes) and by crawl/ingest-file when they produce no new embeddable
 * chunks at all (e.g. re-crawling unchanged content).
 */
export async function finalizeSourceIfFullyEmbedded(sourceId: string, scope: TenancyScope) {
  const [remaining] = await db
    .select({ id: chunks.id })
    .from(chunks)
    .where(
      and(
        eq(chunks.sourceId, sourceId),
        eq(chunks.tenantId, scope.tenantId),
        eq(chunks.agentId, scope.agentId),
        isNull(chunks.embedding)
      )
    )
    .limit(1);

  if (!remaining) {
    await setSourceStatus(sourceId, "ready", scope);
  }
}
