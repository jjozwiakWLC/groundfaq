"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { analyticsEvents } from "@/lib/analytics";

export function BillingActions({
  plan,
  hasCustomer,
}: {
  plan: string;
  hasCustomer: boolean;
}) {
  const t = useTranslations("Dashboard.billing");
  const locale = useLocale();
  const [pending, setPending] = useState<"starter" | "growth" | "portal" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function startCheckout(target: "starter" | "growth") {
    setError(null);
    setPending(target);
    analyticsEvents.checkoutStart(target);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: target, locale }),
      });
      const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!res.ok || !data?.url) {
        setError(data?.error === "payments_not_configured" ? t("notConfigured") : t("error"));
        return;
      }
      window.location.href = data.url;
    } catch {
      setError(t("error"));
    } finally {
      setPending(null);
    }
  }

  async function openPortal() {
    setError(null);
    setPending("portal");
    try {
      const res = await fetch("/api/billing/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale }),
      });
      const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!res.ok || !data?.url) {
        setError(data?.error === "payments_not_configured" ? t("notConfigured") : t("error"));
        return;
      }
      window.location.href = data.url;
    } catch {
      setError(t("error"));
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {plan === "free" ? (
          <>
            <Button
              size="sm"
              disabled={pending !== null}
              onClick={() => startCheckout("starter")}
            >
              {pending === "starter" ? t("redirecting") : t("upgradeStarter")}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={pending !== null}
              onClick={() => startCheckout("growth")}
            >
              {pending === "growth" ? t("redirecting") : t("upgradeGrowth")}
            </Button>
          </>
        ) : null}
        {plan === "starter" ? (
          <Button size="sm" disabled={pending !== null} onClick={() => startCheckout("growth")}>
            {pending === "growth" ? t("redirecting") : t("upgradeGrowth")}
          </Button>
        ) : null}
        {hasCustomer ? (
          <Button
            size="sm"
            variant="secondary"
            disabled={pending !== null}
            onClick={() => openPortal()}
          >
            {pending === "portal" ? t("redirecting") : t("manage")}
          </Button>
        ) : null}
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
    </div>
  );
}
