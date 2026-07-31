"use server";

import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { hash } from "bcryptjs";
import { z } from "zod";
import { users } from "@groundfaq/db";
import { db } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/email/send";
import { locales } from "@/i18n/routing";

const RESET_TTL_MS = 60 * 60 * 1000;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

const requestSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  locale: z.enum(locales),
});

export type ForgotPasswordState = { ok?: boolean; error?: string } | undefined;

export async function requestPasswordResetAction(
  _prev: ForgotPasswordState,
  formData: FormData
): Promise<ForgotPasswordState> {
  const parsed = requestSchema.safeParse({
    email: formData.get("email"),
    locale: formData.get("locale"),
  });

  // Always return ok to avoid email enumeration.
  if (!parsed.success) {
    return { ok: true };
  }

  const { email, locale } = parsed.data;
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (user?.passwordHash) {
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + RESET_TTL_MS);
    await db
      .update(users)
      .set({
        passwordResetTokenHash: hashToken(token),
        passwordResetExpiresAt: expiresAt,
      })
      .where(eq(users.id, user.id));

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3332";
    const resetUrl = `${appUrl}/${locale}/reset-password?token=${token}`;
    await sendPasswordResetEmail({ to: user.email, resetUrl });
  }

  return { ok: true };
}

const resetSchema = z.object({
  token: z.string().min(20),
  password: z.string().min(8).max(200),
  locale: z.enum(locales),
});

export type ResetPasswordState = { ok?: boolean; error?: string } | undefined;

export async function resetPasswordAction(
  _prev: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const parsed = resetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    locale: formData.get("locale"),
  });

  if (!parsed.success) {
    return { error: "invalid" };
  }

  const { token, password } = parsed.data;
  const tokenHash = hashToken(token);
  const now = new Date();

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.passwordResetTokenHash, tokenHash))
    .limit(1);

  if (!user?.passwordResetExpiresAt || user.passwordResetExpiresAt < now) {
    return { error: "expired" };
  }

  const passwordHash = await hash(password, 12);
  await db
    .update(users)
    .set({
      passwordHash,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
    })
    .where(eq(users.id, user.id));

  return { ok: true };
}
