import { jobs } from "@groundfaq/db";
import { db } from "../db";
import { embedQueue } from "../queues";

export async function enqueueEmbedJob(params: {
  tenantId: string;
  agentId: string;
  sourceId: string;
  documentId: string;
}) {
  const [jobRow] = await db
    .insert(jobs)
    .values({
      tenantId: params.tenantId,
      agentId: params.agentId,
      type: "embed",
      status: "pending",
      payload: { sourceId: params.sourceId, documentId: params.documentId },
    })
    .returning();

  await embedQueue.add("embed", {
    jobId: jobRow.id,
    tenantId: params.tenantId,
    agentId: params.agentId,
    sourceId: params.sourceId,
    documentId: params.documentId,
  });
}
