"use server";

import { eq } from "drizzle-orm";
import { tenants, users } from "@groundfaq/db";
import { db } from "@/lib/db";
import { getDashboardContext } from "@/lib/dashboard-context";
import { notifyAfterOnboardingComplete } from "@/lib/email/lifecycle";

export async function completeOnboardingAction(): Promise<{ ok: boolean; error?: string }> {
  const ctx = await getDashboardContext();
  if (!ctx) return { ok: false, error: "unauthorized" };

  await db
    .update(tenants)
    .set({ onboardingCompletedAt: new Date() })
    .where(eq(tenants.id, ctx.tenantId));

  const [user] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, ctx.userId))
    .limit(1);

  if (user?.email) {
    void notifyAfterOnboardingComplete({
      email: user.email,
      companyName: ctx.tenantName,
    }).catch((err) => console.error("[onboarding] welcome live email failed", err));
  }

  return { ok: true };
}
