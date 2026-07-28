import { and, eq } from "drizzle-orm";
import { memberships } from "@groundfaq/db";
import { db } from "./db";

/**
 * Confirms that `userId` belongs to `tenantId` and returns the membership
 * row. Throws `Error("FORBIDDEN")` when no such membership exists, which
 * callers (route handlers, server actions) should treat as an authorization
 * failure rather than a "not found".
 */
export async function requireMembership(userId: string, tenantId: string) {
  const [membership] = await db
    .select()
    .from(memberships)
    .where(and(eq(memberships.userId, userId), eq(memberships.tenantId, tenantId)))
    .limit(1);

  if (!membership) {
    throw new Error("FORBIDDEN");
  }

  return membership;
}
