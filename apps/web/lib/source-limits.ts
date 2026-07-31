import { and, eq, sql } from "drizzle-orm";
import { sources, tenants } from "@groundfaq/db";
import { db } from "./db";
import {
  getMaxFileSources,
  getMaxPagesPerCrawl,
  getMaxUrlSources,
  normalizePlan,
  type PlanId,
} from "./plans";

const FILE_TYPES = ["pdf", "docx", "txt"] as const;

export async function getTenantPlanId(tenantId: string): Promise<PlanId> {
  const [row] = await db
    .select({ plan: tenants.plan })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);
  return normalizePlan(row?.plan);
}

export async function countSourcesByKind(
  tenantId: string,
  agentId: string,
  kind: "url" | "file"
): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(sources)
    .where(
      and(
        eq(sources.tenantId, tenantId),
        eq(sources.agentId, agentId),
        kind === "url"
          ? eq(sources.type, "url")
          : sql`${sources.type} in ('pdf', 'docx', 'txt')`
      )
    );
  return row?.count ?? 0;
}

export async function assertCanAddUrlSource(
  tenantId: string,
  agentId: string
): Promise<{ ok: true; plan: PlanId; maxPages: number } | { ok: false; error: string; max: number }> {
  const plan = await getTenantPlanId(tenantId);
  const max = getMaxUrlSources(plan);
  const count = await countSourcesByKind(tenantId, agentId, "url");
  if (count >= max) {
    return { ok: false, error: "url_source_limit", max };
  }
  return { ok: true, plan, maxPages: getMaxPagesPerCrawl(plan) };
}

export async function assertCanAddFileSource(
  tenantId: string,
  agentId: string
): Promise<{ ok: true; plan: PlanId } | { ok: false; error: string; max: number }> {
  const plan = await getTenantPlanId(tenantId);
  const max = getMaxFileSources(plan);
  const count = await countSourcesByKind(tenantId, agentId, "file");
  if (count >= max) {
    return { ok: false, error: "file_source_limit", max };
  }
  return { ok: true, plan };
}

export { FILE_TYPES };
