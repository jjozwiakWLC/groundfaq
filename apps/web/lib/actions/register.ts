"use server";

import { AuthError } from "next-auth";
import { hash } from "bcryptjs";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { agents, memberships, tenants, users } from "@groundfaq/db";
import { db } from "@/lib/db";
import { signIn } from "@/lib/auth";
import { notifyAfterRegister } from "@/lib/email/lifecycle";
import { locales } from "@/i18n/routing";

const registerSchema = z.object({
  companyName: z.string().trim().min(2, "too_short").max(120, "too_long"),
  email: z.string().trim().toLowerCase().email("invalid_email"),
  password: z.string().min(8, "too_short").max(72, "too_long"),
  locale: z.enum(locales),
});

export type RegisterState = { error: string } | undefined;

const POSTGRES_UNIQUE_VIOLATION = "23505";

export async function registerAction(
  _prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const parsed = registerSchema.safeParse({
    companyName: formData.get("companyName"),
    email: formData.get("email"),
    password: formData.get("password"),
    locale: formData.get("locale"),
  });

  if (!parsed.success) {
    return { error: "invalid" };
  }

  const { companyName, email, password, locale } = parsed.data;

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    return { error: "exists" };
  }

  const passwordHash = await hash(password, 10);

  try {
    await db.transaction(async (tx) => {
      const [user] = await tx.insert(users).values({ email, passwordHash }).returning();
      const [tenant] = await tx.insert(tenants).values({ name: companyName }).returning();
      await tx.insert(memberships).values({
        tenantId: tenant.id,
        userId: user.id,
        role: "owner",
      });
      await tx.insert(agents).values({
        tenantId: tenant.id,
        name: `${companyName} Assistant`,
        widgetKey: `wk_${nanoid()}`,
      });
    });
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === POSTGRES_UNIQUE_VIOLATION) {
      return { error: "exists" };
    }
    throw err;
  }

  void notifyAfterRegister({ email, companyName, locale }).catch((err) => {
    console.error("[register] lifecycle notify failed", err);
  });

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: `/${locale}/onboarding`,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: "signin_failed" };
    }
    // `signIn` throws Next.js's internal redirect signal on success; let it
    // propagate so the navigation actually happens.
    throw err;
  }
}
