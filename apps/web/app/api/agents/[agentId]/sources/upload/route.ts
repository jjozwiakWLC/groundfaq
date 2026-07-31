import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { jobs, sources } from "@groundfaq/db";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { AgentAccessError, getAgentForMember } from "@/lib/agents";
import { ingestQueue } from "@/lib/queues";
import { assertCanAddFileSource } from "@/lib/source-limits";

// Buffers uploaded files in memory (Buffer/base64), never touching disk.
export const runtime = "nodejs";

type RouteContext = { params: Promise<{ agentId: string }> };

// MVP choice: no binary persistence (disk or object storage) for uploads —
// only the text extracted by the worker (pdf-parse/mammoth) is kept, in
// `documents`/`chunks`. The original bytes are base64-encoded into the
// `ingest-file` job payload for the worker to parse, then discarded; they
// never land on disk. A 10MB cap keeps that payload reasonable for Redis.
// Production should swap this for object storage (S3) + a storage key in
// the job payload instead.
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const EXTENSION_TO_SOURCE_TYPE: Record<string, string> = {
  pdf: "pdf",
  docx: "docx",
  txt: "txt",
};

function agentAccessErrorResponse(err: AgentAccessError) {
  return NextResponse.json(
    { error: err.kind },
    { status: err.kind === "not_found" ? 404 : 403 }
  );
}

export async function POST(request: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { agentId } = await params;

  let agent;
  try {
    agent = await getAgentForMember(agentId, session.user.id);
  } catch (err) {
    if (err instanceof AgentAccessError) return agentAccessErrorResponse(err);
    throw err;
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "missing_file" }, { status: 400 });
  }

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const type = EXTENSION_TO_SOURCE_TYPE[extension];
  if (!type) {
    return NextResponse.json({ error: "unsupported_file_type" }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "file_too_large" }, { status: 413 });
  }

  const limit = await assertCanAddFileSource(agent.tenantId, agent.id);
  if (!limit.ok) {
    return NextResponse.json(
      { error: limit.error, max: limit.max },
      { status: 403 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const [source] = await db
    .insert(sources)
    .values({
      tenantId: agent.tenantId,
      agentId: agent.id,
      type,
      filename: file.name,
      status: "pending",
    })
    .returning();

  const [job] = await db
    .insert(jobs)
    .values({
      tenantId: agent.tenantId,
      agentId: agent.id,
      type: "ingest-file",
      status: "pending",
      payload: { sourceId: source.id, filename: file.name },
    })
    .returning();

  try {
    await ingestQueue.add("ingest-file", {
      jobId: job.id,
      sourceId: source.id,
      agentId: agent.id,
      tenantId: agent.tenantId,
      filename: file.name,
      mimeType: file.type || "application/octet-stream",
      contentBase64: buffer.toString("base64"),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "queue_enqueue_failed";
    await db
      .update(jobs)
      .set({ status: "failed", error: message, updatedAt: new Date() })
      .where(eq(jobs.id, job.id));
    await db
      .update(sources)
      .set({ status: "error", errorMessage: message, updatedAt: new Date() })
      .where(eq(sources.id, source.id));
    return NextResponse.json({ error: "queue_unavailable" }, { status: 503 });
  }

  return NextResponse.json({ source }, { status: 201 });
}
