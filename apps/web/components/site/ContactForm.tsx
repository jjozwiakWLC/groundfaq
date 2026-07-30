"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";

import { contactAction, type ContactState } from "@/lib/actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ContactForm({ locale }: { locale: string }) {
  const t = useTranslations("Contact");
  const [state, formAction, pending] = useActionState<ContactState, FormData>(
    contactAction,
    undefined
  );

  if (state && "success" in state) {
    return (
      <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-8 text-center text-[var(--ink)]">
        {t("success")}
      </p>
    );
  }

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm"
    >
      <input type="hidden" name="locale" value={locale} />
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="contact-name">{t("name")}</Label>
          <Input id="contact-name" name="name" type="text" required minLength={2} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">{t("email")}</Label>
          <Input id="contact-email" name="email" type="email" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-message">{t("message")}</Label>
          <textarea
            id="contact-message"
            name="message"
            required
            minLength={10}
            rows={5}
            className="flex w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--blue)]"
          />
        </div>
        {state?.error ? (
          <p className="text-sm text-[var(--unknown)]" role="alert">
            {state.error === "invalid" ? t("errorInvalid") : t("errorGeneric")}
          </p>
        ) : null}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? t("sending") : t("submit")}
        </Button>
      </div>
    </form>
  );
}
