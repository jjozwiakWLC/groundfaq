import { and, eq, isNull } from "drizzle-orm";
import { chunks, jobs, sources } from "@groundfaq/db";
import { db } from "../db";

export async function markJobRunning(jobId: string) {
  await db.update(jobs).set({ status: "running", updatedAt: new Date() }).where(eq(jobs.id, jobId));
}

export async function markJobCompleted(jobId: string) {
  await db.update(jobs).set({ status: "completed", updatedAt: new Date() }).where(eq(jobs.id, jobId));
}

export async function markJobFailed(jobId: string, error: string) {
  await db.update(jobs).set({ status: "failed", error, updatedAt: new Date() }).where(eq(jobs.id, jobId));
}

/** `status` is one of `pending|crawling|ready|error` (see schema/knowledge.ts). */
export async function setSourceStatus(sourceId: string, status: string, errorMessage: string | null = null) {
  await db
    .update(sources)
    .set({ status, errorMessage, updatedAt: new Date() })
    .where(eq(sources.id, sourceId));
}

export async function markSourceCrawled(sourceId: string) {
  await db
    .update(sources)
    .set({ lastCrawledAt: new Date(), updatedAt: new Date() })
    .where(eq(sources.id, sourceId));
}

/**
 * Flips a source to `ready` once every chunk belonging to it has an
 * embedding. Called both by the embed worker (after each document's batch
 * finishes) and by crawl/ingest-file when they produce no new embeddable
 * chunks at all (e.g. re-crawling unchanged content).
 */
export async function finalizeSourceIfFullyEmbedded(sourceId: string) {
  const [remaining] = await db
    .select({ id: chunks.id })
    .from(chunks)
    .where(and(eq(chunks.sourceId, sourceId), isNull(chunks.embedding)))
    .limit(1);

  if (!remaining) {
    await setSourceStatus(sourceId, "ready");
  }
}
