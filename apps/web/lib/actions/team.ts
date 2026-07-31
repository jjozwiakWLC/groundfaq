"use server";

import { createHash, randomBytes } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { memberships, tenantInvites, users } from "@groundfaq/db";
import { db } from "@/lib/db";
import { getDashboardContext } from "@/lib/dashboard-context";
import { requireMembership } from "@/lib/tenancy";
import { sendTeamInviteEmail } from "@/lib/email/send";
import { appDashboardUrl } from "@/lib/notify/owner";
import { locales } from "@/i18n/routing";

const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  role: z.enum(["admin", "member"]).default("member"),
  locale: z.enum(locales).default("en"),
});

export type TeamActionState = { error?: string; ok?: boolean } | undefined;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function inviteTeamMemberAction(
  _prev: TeamActionState,
  formData: FormData
): Promise<TeamActionState> {
  const ctx = await getDashboardContext();
  if (!ctx) return { error: "unauthorized" };

  const membership = await requireMembership(ctx.userId, ctx.tenantId);
  if (membership.role !== "owner" && membership.role !== "admin") {
    return { error: "forbidden" };
  }

  const parsed = inviteSchema.safeParse({
    email: formData.get("email"),
    role: formData.get("role") || "member",
    locale: formData.get("locale") || "en",
  });
  if (!parsed.success) return { error: "invalid" };

  const { email, role, locale } = parsed.data;

  const [existingUser] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existingUser) {
    const [existingMembership] = await db
      .select({ id: memberships.id })
      .from(memberships)
      .where(and(eq(memberships.tenantId, ctx.tenantId), eq(memberships.userId, existingUser.id)))
      .limit(1);
    if (existingMembership) return { error: "already_member" };
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await db.insert(tenantInvites).values({
    tenantId: ctx.tenantId,
    email,
    role,
    tokenHash,
    invitedByUserId: ctx.userId,
    expiresAt,
  });

  const inviteUrl = appDashboardUrl(`/invite/${token}`, locale);
  await sendTeamInviteEmail({
    to: email,
    inviteUrl,
    tenantName: ctx.tenantName,
  });

  return { ok: true };
}

export async function acceptTeamInviteAction(
  token: string,
  locale: string
): Promise<{ error?: string; redirectTo?: string }> {
  const ctx = await getDashboardContext();
  if (!ctx) return { error: "unauthorized" };

  const tokenHash = hashToken(token);
  const [invite] = await db
    .select()
    .from(tenantInvites)
    .where(and(eq(tenantInvites.tokenHash, tokenHash), isNull(tenantInvites.acceptedAt)))
    .limit(1);

  if (!invite) return { error: "invalid" };
  if (invite.expiresAt.getTime() < Date.now()) return { error: "expired" };

  const [user] = await db.select().from(users).where(eq(users.id, ctx.userId)).limit(1);
  if (!user || user.email.toLowerCase() !== invite.email.toLowerCase()) {
    return { error: "email_mismatch" };
  }

  await db.transaction(async (tx) => {
    await tx
      .insert(memberships)
      .values({
        tenantId: invite.tenantId,
        userId: ctx.userId,
        role: invite.role,
      })
      .onConflictDoNothing({
        target: [memberships.tenantId, memberships.userId],
      });
    await tx
      .update(tenantInvites)
      .set({ acceptedAt: new Date() })
      .where(eq(tenantInvites.id, invite.id));
  });

  return { redirectTo: `/${locale}/dashboard` };
}
