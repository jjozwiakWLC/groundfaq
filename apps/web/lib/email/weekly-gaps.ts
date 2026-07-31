import { and, desc, eq, isNull } from "drizzle-orm";
import { knowledgeGaps, memberships, tenants, users } from "@groundfaq/db";
import { db } from "../db";
import { appDashboardUrl } from "../notify/owner";
import { sendWeeklyGapsDigest, type GapsDigestItem } from "./send";

const MAX_ITEMS = 10;

function samples(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((q): q is string => typeof q === "string").slice(0, 3);
}

export type WeeklyGapsDigestStats = {
  tenantsProcessed: number;
  emailsSent: number;
  emailsFailed: number;
};

/** Send open-gap digests to each tenant owner. */
export async function runWeeklyGapsDigests(): Promise<WeeklyGapsDigestStats> {
  const tenantRows = await db.select({ id: tenants.id, name: tenants.name }).from(tenants);
  let emailsSent = 0;
  let emailsFailed = 0;

  for (const tenant of tenantRows) {
    const gaps = await db
      .select()
      .from(knowledgeGaps)
      .where(and(eq(knowledgeGaps.tenantId, tenant.id), isNull(knowledgeGaps.resolvedAt)))
      .orderBy(desc(knowledgeGaps.count))
      .limit(MAX_ITEMS);

    const [owner] = await db
      .select({ email: users.email })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(eq(memberships.tenantId, tenant.id))
      .limit(1);

    if (!owner?.email) continue;

    // Skip quiet tenants with zero gaps (optional noise reduction — still notify? Spec said weekly topics.
    // Skip empty digests to avoid spam for idle Free accounts.
    if (gaps.length === 0) continue;

    const items: GapsDigestItem[] = gaps.map((g) => ({
      intentKey: g.intentKey,
      count: g.count,
      sampleQuestions: samples(g.sampleQuestions),
    }));

    const result = await sendWeeklyGapsDigest({
      to: owner.email,
      companyName: tenant.name,
      gapsUrl: appDashboardUrl("/dashboard/gaps"),
      items,
    });

    if (result.ok) emailsSent += 1;
    else emailsFailed += 1;
  }

  return {
    tenantsProcessed: tenantRows.length,
    emailsSent,
    emailsFailed,
  };
}
