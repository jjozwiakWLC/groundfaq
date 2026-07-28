import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import { ingestDocument } from "../lib/ingest-document";
import { enqueueEmbedJob } from "../lib/enqueue-embed";
import {
  finalizeSourceIfFullyEmbedded,
  markJobCompleted,
  markJobFailed,
  markJobRunning,
  markSourceCrawled,
  setSourceStatus,
} from "../lib/jobs-tracking";
import { assertJobContext, tenancyScope } from "../lib/validate-job-context";

export type IngestFileJobData = {
  jobId: string;
  sourceId: string;
  agentId: string;
  tenantId: string;
  filename: string;
  mimeType: string;
  /**
   * Base64-encoded file bytes. MVP choice: the web app does not persist
   * uploaded files to disk/object storage — the extracted text is what gets
   * kept (in `documents`/`chunks`). The original bytes only exist
   * transiently in the BullMQ job payload (Redis) and this Buffer, then are
   * discarded once text extraction finishes. See apps/worker/README.md.
   */
  contentBase64: string;
};

export type IngestFileResult = { documentId: string | null };

export async function runIngestFile(data: IngestFileJobData): Promise<IngestFileResult> {
  const { jobId, sourceId, agentId, tenantId, filename, mimeType } = data;
  const scope = tenancyScope(tenantId, agentId);

  try {
    await assertJobContext({ jobId, tenantId, agentId, type: "ingest-file", sourceId });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await markJobFailed(jobId, message, scope);
    await setSourceStatus(sourceId, "error", scope, message);
    throw err;
  }

  await markJobRunning(jobId, scope);
  // Reuses the `crawling` status as the generic "processing" state — the
  // `sources.status` enum (pending|crawling|ready|error) predates file
  // uploads; renaming it is a nice-to-have follow-up, not a blocker.
  await setSourceStatus(sourceId, "crawling", scope);

  try {
    const buffer = Buffer.from(data.contentBase64, "base64");
    const text = await extractText(buffer, filename, mimeType);

    if (!text || text.trim().length === 0) {
      throw new Error(`No extractable text found in "${filename}"`);
    }

    const title = filename.replace(/\.[^./]+$/, "") || filename;
    const result = await ingestDocument({ tenantId, agentId, sourceId, title, url: null, text });

    await markSourceCrawled(sourceId, scope);

    if (result?.isNew && result.chunkCount > 0) {
      await enqueueEmbedJob({ tenantId, agentId, sourceId, documentId: result.documentId });
    } else {
      await finalizeSourceIfFullyEmbedded(sourceId, scope);
    }

    await markJobCompleted(jobId, scope);
    return { documentId: result?.documentId ?? null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await markJobFailed(jobId, message, scope);
    await setSourceStatus(sourceId, "error", scope, message);
    throw err;
  }
}

async function extractText(buffer: Buffer, filename: string, mimeType: string): Promise<string> {
  const extension = filename.split(".").pop()?.toLowerCase();

  if (extension === "pdf" || mimeType === "application/pdf") {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  if (extension === "docx" || mimeType.includes("wordprocessingml")) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  return buffer.toString("utf8");
}
