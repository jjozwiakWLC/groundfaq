"use server";

import { AuthError } from "next-auth";
import { z } from "zod";
import { signIn } from "@/lib/auth";
import { locales } from "@/i18n/routing";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("invalid"),
  password: z.string().min(1, "invalid"),
  locale: z.enum(locales),
  callbackUrl: z.string().optional(),
});

function safeCallbackUrl(raw: string | undefined, locale: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return `/${locale}/dashboard`;
  }
  return raw;
}

export type LoginState = { error: string } | undefined;

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    locale: formData.get("locale"),
    callbackUrl: formData.get("callbackUrl") || undefined,
  });

  if (!parsed.success) {
    return { error: "invalid" };
  }

  const { email, password, locale, callbackUrl } = parsed.data;

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: safeCallbackUrl(callbackUrl, locale),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: "invalid" };
    }
    // `signIn` throws Next.js's internal redirect signal on success; let it
    // propagate so the navigation actually happens.
    throw err;
  }
}
