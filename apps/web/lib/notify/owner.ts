import { eq } from "drizzle-orm";
import { memberships, tenants, users } from "@groundfaq/db";
import { db } from "../db";

export async function getTenantOwnerEmail(tenantId: string): Promise<string | null> {
  const [owner] = await db
    .select({ email: users.email })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(memberships.tenantId, tenantId))
    .limit(1);
  return owner?.email ?? null;
}

export async function getTenantName(tenantId: string): Promise<string | null> {
  const [row] = await db
    .select({ name: tenants.name })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);
  return row?.name ?? null;
}

export function appDashboardUrl(path: string, locale = "en"): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3332";
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${appUrl}/${locale}${clean}`;
}
