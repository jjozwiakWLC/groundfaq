"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { acceptTeamInviteAction } from "@/lib/actions/team";
import { Button } from "@/components/ui/button";

export function AcceptInviteButton({ token, locale }: { token: string; locale: string }) {
  const t = useTranslations("Dashboard.team");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="space-y-3">
      <Button
        type="button"
        disabled={pending}
        onClick={() => {
          setError(null);
          start(async () => {
            const result = await acceptTeamInviteAction(token, locale);
            if (result.error) {
              setError(result.error);
              return;
            }
            if (result.redirectTo) router.push(result.redirectTo);
          });
        }}
      >
        {pending ? t("accepting") : t("accept")}
      </Button>
      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {t(`errors.${error}`)}
        </p>
      ) : null}
    </div>
  );
}
