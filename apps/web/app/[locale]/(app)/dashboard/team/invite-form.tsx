"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { inviteTeamMemberAction, type TeamActionState } from "@/lib/actions/team";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function InviteForm({ locale }: { locale: string }) {
  const t = useTranslations("Dashboard.team");
  const [state, action, pending] = useActionState<TeamActionState, FormData>(
    inviteTeamMemberAction,
    undefined
  );

  return (
    <form action={action} className="flex max-w-lg flex-col gap-3 rounded-xl border border-[var(--rule)] bg-[var(--surface)] p-4">
      <input type="hidden" name="locale" value={locale} />
      <label className="block text-sm font-medium text-[var(--ink)]">
        {t("email")}
        <Input name="email" type="email" required className="mt-1" placeholder="colleague@company.com" />
      </label>
      <label className="block text-sm font-medium text-[var(--ink)]">
        {t("role")}
        <select
          name="role"
          defaultValue="member"
          className="mt-1 w-full rounded-md border border-[var(--rule)] px-3 py-2 text-sm"
        >
          <option value="member">{t("roleMember")}</option>
          <option value="admin">{t("roleAdmin")}</option>
        </select>
      </label>
      {state?.error ? (
        <p className="text-sm text-red-600" role="alert">
          {t(`errors.${state.error}`)}
        </p>
      ) : null}
      {state?.ok ? (
        <p className="text-sm text-emerald-700" role="status">
          {t("inviteSent")}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} size="sm" className="self-start">
        {pending ? t("sending") : t("sendInvite")}
      </Button>
    </form>
  );
}
