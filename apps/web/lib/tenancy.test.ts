import { afterAll, describe, expect, it } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { agents, memberships, tenants, users } from "@groundfaq/db";
import { client, db } from "./db";
import { requireMembership } from "./tenancy";

// Exercises `requireMembership` against a real Postgres instance (the
// docker-compose Postgres on DATABASE_URL, defaulting to localhost:55432)
// to prove tenant isolation end-to-end rather than mocking the query layer.

const createdTenantIds: string[] = [];
const createdUserIds: string[] = [];

async function isDatabaseReachable() {
  try {
    await client`select 1`;
    return true;
  } catch {
    return false;
  }
}

function shouldRequireDatabase() {
  return Boolean(process.env.DATABASE_URL) || process.env.REQUIRE_DB_TESTS === "1";
}

afterAll(async () => {
  if (createdTenantIds.length > 0) {
    // `tenants` cascades to memberships/agents, so this alone cleans those up.
    await db.delete(tenants).where(inArray(tenants.id, createdTenantIds));
  }
  if (createdUserIds.length > 0) {
    await db.delete(users).where(inArray(users.id, createdUserIds));
  }
  await client.end({ timeout: 1 });
});

describe("requireMembership tenant isolation", () => {
  it("scopes agents to the caller's tenant and rejects cross-tenant access", async (ctx) => {
    if (!(await isDatabaseReachable())) {
      if (shouldRequireDatabase()) {
        throw new Error(
          "Database required but unreachable (set DATABASE_URL or REQUIRE_DB_TESTS=1 in CI; start docker compose for local runs)"
        );
      }
      ctx.skip();
      return;
    }

    const [tenantA] = await db
      .insert(tenants)
      .values({ name: `Tenant A ${Date.now()}` })
      .returning();
    const [tenantB] = await db
      .insert(tenants)
      .values({ name: `Tenant B ${Date.now()}` })
      .returning();
    createdTenantIds.push(tenantA.id, tenantB.id);

    const [userA] = await db
      .insert(users)
      .values({ email: `user-a-${Date.now()}@example.com` })
      .returning();
    const [userB] = await db
      .insert(users)
      .values({ email: `user-b-${Date.now()}@example.com` })
      .returning();
    createdUserIds.push(userA.id, userB.id);

    await db.insert(memberships).values([
      { tenantId: tenantA.id, userId: userA.id, role: "owner" },
      { tenantId: tenantB.id, userId: userB.id, role: "owner" },
    ]);

    const [agentA] = await db
      .insert(agents)
      .values({ tenantId: tenantA.id, name: "Agent A", widgetKey: `wk_test_a_${Date.now()}` })
      .returning();
    const [agentB] = await db
      .insert(agents)
      .values({ tenantId: tenantB.id, name: "Agent B", widgetKey: `wk_test_b_${Date.now()}` })
      .returning();

    // User A is a legitimate member of tenant A: membership resolves, and
    // agents scoped by that tenant only ever surface tenant A's data.
    const membershipA = await requireMembership(userA.id, tenantA.id);
    expect(membershipA.tenantId).toBe(tenantA.id);

    const tenantAAgents = await db.select().from(agents).where(eq(agents.tenantId, membershipA.tenantId));
    const tenantAAgentIds = tenantAAgents.map((agent) => agent.id);
    expect(tenantAAgentIds).toContain(agentA.id);
    expect(tenantAAgentIds).not.toContain(agentB.id);

    // User A has no membership in tenant B, so requiring it must be
    // rejected before any tenant-B-scoped query (e.g. for agentB) can run.
    await expect(requireMembership(userA.id, tenantB.id)).rejects.toThrow("FORBIDDEN");
  });
});
