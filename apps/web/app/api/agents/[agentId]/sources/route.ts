import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { jobs, sources } from "@groundfaq/db";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { AgentAccessError, getAgentForMember } from "@/lib/agents";
import { crawlQueue } from "@/lib/queues";
import { assertCanAddUrlSource } from "@/lib/source-limits";
import { isBlockedUrl } from "@/lib/ssrf";

type RouteContext = { params: Promise<{ agentId: string }> };

const createSourceSchema = z.object({
  url: z.string().trim().url("invalid_url"),
});

function agentAccessErrorResponse(err: AgentAccessError) {
  return NextResponse.json(
    { error: err.kind },
    { status: err.kind === "not_found" ? 404 : 403 }
  );
}

export async function GET(_request: Request, { params }: RouteContext) {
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

  const rows = await db
    .select()
    .from(sources)
    .where(and(eq(sources.tenantId, agent.tenantId), eq(sources.agentId, agent.id)))
    .orderBy(desc(sources.createdAt));

  return NextResponse.json({ sources: rows });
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

  const body = await request.json().catch(() => null);
  const parsed = createSourceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_url" }, { status: 400 });
  }
  const { url } = parsed.data;

  if (isBlockedUrl(url)) {
    return NextResponse.json({ error: "url_not_allowed" }, { status: 400 });
  }

  const limit = await assertCanAddUrlSource(agent.tenantId, agent.id);
  if (!limit.ok) {
    return NextResponse.json(
      { error: limit.error, max: limit.max },
      { status: 403 }
    );
  }

  const [source] = await db
    .insert(sources)
    .values({
      tenantId: agent.tenantId,
      agentId: agent.id,
      type: "url",
      url,
      status: "pending",
    })
    .returning();

  const [job] = await db
    .insert(jobs)
    .values({
      tenantId: agent.tenantId,
      agentId: agent.id,
      type: "crawl",
      status: "pending",
      payload: { sourceId: source.id, url, maxPages: limit.maxPages },
    })
    .returning();

  try {
    await crawlQueue.add("crawl", {
      jobId: job.id,
      sourceId: source.id,
      agentId: agent.id,
      tenantId: agent.tenantId,
      url,
      maxPages: limit.maxPages,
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
