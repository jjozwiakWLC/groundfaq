import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { jobs, sources } from "@groundfaq/db";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { AgentAccessError, getAgentForMember } from "@/lib/agents";
import { crawlQueue } from "@/lib/queues";
import { getMaxPagesPerCrawl } from "@/lib/plans";
import { getTenantPlanId } from "@/lib/source-limits";

type RouteContext = { params: Promise<{ agentId: string; sourceId: string }> };

function agentAccessErrorResponse(err: AgentAccessError) {
  return NextResponse.json(
    { error: err.kind },
    { status: err.kind === "not_found" ? 404 : 403 }
  );
}

/** Re-enqueue a crawl for an existing URL source (resync). */
export async function POST(_request: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { agentId, sourceId } = await params;

  let agent;
  try {
    agent = await getAgentForMember(agentId, session.user.id);
  } catch (err) {
    if (err instanceof AgentAccessError) return agentAccessErrorResponse(err);
    throw err;
  }

  const [source] = await db
    .select()
    .from(sources)
    .where(
      and(
        eq(sources.id, sourceId),
        eq(sources.tenantId, agent.tenantId),
        eq(sources.agentId, agent.id)
      )
    )
    .limit(1);

  if (!source) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  if (source.type !== "url" || !source.url) {
    return NextResponse.json({ error: "resync_url_only" }, { status: 400 });
  }

  if (source.status === "pending" || source.status === "crawling") {
    return NextResponse.json({ error: "already_running" }, { status: 409 });
  }

  await db
    .update(sources)
    .set({
      status: "pending",
      errorMessage: null,
      updatedAt: new Date(),
    })
    .where(eq(sources.id, source.id));

  const plan = await getTenantPlanId(agent.tenantId);
  const maxPages = getMaxPagesPerCrawl(plan);

  const [job] = await db
    .insert(jobs)
    .values({
      tenantId: agent.tenantId,
      agentId: agent.id,
      type: "crawl",
      status: "pending",
      payload: { sourceId: source.id, url: source.url, resync: true, maxPages },
    })
    .returning();

  try {
    await crawlQueue.add("crawl", {
      jobId: job.id,
      sourceId: source.id,
      agentId: agent.id,
      tenantId: agent.tenantId,
      url: source.url,
      maxPages,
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

  return NextResponse.json({ ok: true, sourceId: source.id, jobId: job.id });
}
