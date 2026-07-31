import { eq } from "drizzle-orm";
import { agents, memberships, tenants } from "@groundfaq/db";
import { auth } from "./auth";
import { db } from "./db";
import { normalizePlan, type PlanId } from "./plans";

export type DashboardContext = {
  userId: string;
  tenantId: string;
  tenantName: string;
  agentId: string;
  agentName: string;
  widgetKey: string;
  plan: PlanId;
  onboardingCompletedAt: Date | null;
  stripeCustomerId: string | null;
};

/**
 * Loads the signed-in user's first membership, tenant, and default agent.
 * Returns null when unauthenticated or no membership exists.
 */
export async function getDashboardContext(): Promise<DashboardContext | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  const [membership] = await db
    .select({ tenantId: memberships.tenantId })
    .from(memberships)
    .where(eq(memberships.userId, session.user.id))
    .limit(1);

  if (!membership) {
    return null;
  }

  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, membership.tenantId))
    .limit(1);

  const [agent] = await db
    .select()
    .from(agents)
    .where(eq(agents.tenantId, membership.tenantId))
    .limit(1);

  if (!tenant || !agent) {
    return null;
  }

  return {
    userId: session.user.id,
    tenantId: tenant.id,
    tenantName: tenant.name,
    agentId: agent.id,
    agentName: agent.name,
    widgetKey: agent.widgetKey,
    plan: normalizePlan(tenant.plan),
    onboardingCompletedAt: tenant.onboardingCompletedAt ?? null,
    stripeCustomerId: tenant.stripeCustomerId ?? null,
  };
}
