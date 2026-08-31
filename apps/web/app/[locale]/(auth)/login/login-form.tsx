"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { loginAction, type LoginState } from "@/lib/actions/login";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DEMO_USER_EMAIL, DEMO_USER_PASSWORD } from "@/scripts/demo-constants";

export function LoginForm({
  locale,
  callbackUrl,
}: {
  locale: string;
  callbackUrl?: string;
}) {
  const t = useTranslations("Login");
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, undefined);
  const showDemoHint = process.env.NODE_ENV === "development";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      {callbackUrl ? <input type="hidden" name="callbackUrl" value={callbackUrl} /> : null}
      <div className="space-y-2">
        <Label htmlFor="email">{t("email")}</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="password">{t("password")}</Label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[var(--stamp)] hover:underline"
          >
            {t("forgotPassword")}
          </Link>
        </div>
        <Input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>
      {state?.error ? <p className="text-sm text-[var(--unknown)]">{t("errorInvalid")}</p> : null}
      {showDemoHint ? (
        <p className="rounded-lg bg-[var(--stamp)]/5 px-3 py-2 text-xs text-[var(--muted)]">
          {t("demoHint", { email: DEMO_USER_EMAIL, password: DEMO_USER_PASSWORD })}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="w-full">
        {t("submit")}
      </Button>
    </form>
  );
}
