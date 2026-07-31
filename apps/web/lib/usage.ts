import { and, eq, gte, sql } from "drizzle-orm";
import { tenants, usageEvents } from "@groundfaq/db";
import { db } from "./db";
import { getMessageLimit, normalizePlan, type PlanId } from "./plans";

/** @deprecated Prefer getMessageLimit(plan) — kept for Free-tier marketing copy. */
export const FREE_MONTHLY_MESSAGE_LIMIT = 50;

function startOfCurrentMonthUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function getTenantPlan(tenantId: string): Promise<PlanId> {
  const [row] = await db
    .select({ plan: tenants.plan })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);
  return normalizePlan(row?.plan);
}

export async function countMonthlyMessages(tenantId: string): Promise<number> {
  const monthStart = startOfCurrentMonthUtc();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(usageEvents)
    .where(
      and(
        eq(usageEvents.tenantId, tenantId),
        eq(usageEvents.kind, "message"),
        gte(usageEvents.createdAt, monthStart)
      )
    );
  return row?.count ?? 0;
}

export async function isOverMessageLimit(tenantId: string): Promise<boolean> {
  const plan = await getTenantPlan(tenantId);
  const limit = getMessageLimit(plan);
  if (limit === null) return false;
  const count = await countMonthlyMessages(tenantId);
  return count >= limit;
}

export async function recordMessageUsage(tenantId: string, agentId: string): Promise<void> {
  await db.insert(usageEvents).values({
    tenantId,
    agentId,
    kind: "message",
    quantity: 1,
  });
}
