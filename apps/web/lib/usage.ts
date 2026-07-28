import { and, eq, gte, sql } from "drizzle-orm";
import { usageEvents } from "@groundfaq/db";
import { db } from "./db";

/** Soft Free-tier cap — enforced before each chat; upgrade path is Plan B (Stripe). */
export const FREE_MONTHLY_MESSAGE_LIMIT = 50;

function startOfCurrentMonthUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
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
  const count = await countMonthlyMessages(tenantId);
  return count >= FREE_MONTHLY_MESSAGE_LIMIT;
}

export async function recordMessageUsage(tenantId: string, agentId: string): Promise<void> {
  await db.insert(usageEvents).values({
    tenantId,
    agentId,
    kind: "message",
    quantity: 1,
  });
}
