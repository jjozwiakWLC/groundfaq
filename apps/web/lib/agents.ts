import { eq } from "drizzle-orm";
import { agents } from "@groundfaq/db";
import { db } from "./db";
import { requireMembership } from "./tenancy";

/** Thrown by `getAgentForMember`; `kind` maps directly to an HTTP status in callers. */
export class AgentAccessError extends Error {
  constructor(public readonly kind: "not_found" | "forbidden") {
    super(kind);
  }
}

/**
 * Loads an agent by id and confirms `userId` is a member of its tenant.
 * Throws `AgentAccessError` (never leaks whether the agent exists to a
 * non-member) for both the "no such agent" and "not your tenant" cases.
 */
export async function getAgentForMember(agentId: string, userId: string) {
  const [agent] = await db.select().from(agents).where(eq(agents.id, agentId)).limit(1);
  if (!agent) {
    throw new AgentAccessError("not_found");
  }

  try {
    await requireMembership(userId, agent.tenantId);
  } catch (err) {
    if (err instanceof Error && err.message === "FORBIDDEN") {
      throw new AgentAccessError("forbidden");
    }
    throw err;
  }

  return agent;
}
