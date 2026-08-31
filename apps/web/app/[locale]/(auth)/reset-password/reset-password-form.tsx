"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { resetPasswordAction, type ResetPasswordState } from "@/lib/actions/password-reset";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function ResetPasswordForm({ locale, token }: { locale: string; token: string }) {
  const t = useTranslations("ResetPassword");
  const [state, formAction, pending] = useActionState<ResetPasswordState, FormData>(
    resetPasswordAction,
    undefined
  );

  if (state?.ok) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-emerald-700">{t("success")}</p>
        <Link href="/login" locale={locale} className="font-medium text-[var(--stamp)] hover:underline">
          {t("goLogin")}
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="token" value={token} />
      <div className="space-y-2">
        <Label htmlFor="password">{t("password")}</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
        />
      </div>
      {state?.error === "expired" ? (
        <p className="text-sm text-[var(--unknown)]">{t("errorExpired")}</p>
      ) : null}
      {state?.error === "invalid" ? (
        <p className="text-sm text-[var(--unknown)]">{t("errorInvalid")}</p>
      ) : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? t("saving") : t("submit")}
      </Button>
    </form>
  );
}
