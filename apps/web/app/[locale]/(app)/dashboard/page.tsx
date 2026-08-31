import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { tenants } from "@groundfaq/db";
import { redirect } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";
import { getMessageLimit, normalizePlan } from "@/lib/plans";
import { countMonthlyMessages } from "@/lib/usage";
import { usageLevel, usagePercent } from "@/lib/usage-display";
import { BillingActions } from "./billing-actions";
import { BillingSync } from "./billing-sync";
import { WidgetInstallSnippet } from "./widget-install-snippet";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3332";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ billing?: string; session_id?: string }>;
};

export default async function DashboardPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { billing, session_id: sessionId } = await searchParams;
  const t = await getTranslations("Dashboard");
  const tUsage = await getTranslations("Dashboard.usage");
  const tBilling = await getTranslations("Dashboard.billing");
  const ctx = await getDashboardContext();

  if (!ctx) {
    return redirect({ href: "/login", locale: locale as Locale });
  }

  const [tenant] = await db.select().from(tenants).where(eq(tenants.id, ctx.tenantId)).limit(1);
  const plan = normalizePlan(tenant?.plan);
  const limit = getMessageLimit(plan);
  const used = await countMonthlyMessages(ctx.tenantId);
  const percent = usagePercent(used, limit);
  const level = usageLevel(used, limit);

  return (
    <div className="space-y-6">
      {sessionId ? <BillingSync sessionId={sessionId} /> : null}
      <div>
        <p className="kicker">Desk · Overview</p>
        <h1 className="display mt-2 text-3xl">{t("title")}</h1>
      </div>

      {billing === "success" ? (
        <div className="border border-[var(--forest)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--forest)]">
          {tBilling("success")}
        </div>
      ) : null}
      {billing === "cancelled" ? (
        <div className="border border-[var(--rule)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)]">
          {tBilling("cancelled")}
        </div>
      ) : null}

      {level !== "ok" ? (
        <div
          className={`border px-4 py-3 text-sm ${
            level === "limit"
              ? "border-[var(--unknown)] bg-[var(--surface)] text-[var(--unknown)]"
              : "border-[var(--ochre)] bg-[var(--surface)] text-[var(--ochre)]"
          }`}
          role="status"
        >
          {level === "limit" ? tUsage("limit") : tUsage("warn")}
        </div>
      ) : null}

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="panel p-4">
          <dt className="kicker">{t("tenant")}</dt>
          <dd className="mt-2 font-display text-2xl tracking-tight">{ctx.tenantName}</dd>
        </div>
        <div className="panel p-4">
          <dt className="kicker">{t("agent")}</dt>
          <dd className="mt-2 font-display text-2xl tracking-tight">{ctx.agentName}</dd>
        </div>
        <div className="panel p-4 sm:col-span-2">
          <dt className="kicker">{t("widgetKey")}</dt>
          <dd className="mt-2 break-all font-mono text-sm">{ctx.widgetKey}</dd>
        </div>
        <div className="panel p-4 sm:col-span-2">
          <dt className="kicker">{tBilling("plan")}</dt>
          <dd className="mt-2 font-display text-2xl capitalize tracking-tight">
            {tBilling(`plans.${plan}`)}
          </dd>
          <div className="mt-4">
            <BillingActions plan={plan} hasCustomer={Boolean(tenant?.stripeCustomerId)} />
          </div>
        </div>
        <div className="panel p-4 sm:col-span-2">
          <dt className="kicker">{tUsage("title")}</dt>
          <dd className="mt-3">
            <p className="text-sm text-[var(--muted)]">
              {limit === null
                ? tUsage("unlimited", { used })
                : tUsage("description", { used, limit })}
            </p>
            {limit !== null ? (
              <div className="mt-3 h-1.5 overflow-hidden bg-[var(--paper-deep)]">
                <div
                  className={`h-full transition-all ${
                    level === "limit"
                      ? "bg-[var(--unknown)]"
                      : level === "warn"
                        ? "bg-[var(--ochre)]"
                        : "bg-[var(--ink)]"
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            ) : null}
          </dd>
        </div>
      </dl>

      {ctx.widgetKey ? (
        <section className="panel p-6">
          <h2 className="font-display text-2xl tracking-tight">{t("installTitle")}</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{t("installDescription")}</p>
          <div className="mt-4">
            <WidgetInstallSnippet
              appUrl={appUrl}
              widgetKey={ctx.widgetKey}
              copyLabel={t("copySnippet")}
              copiedLabel={t("copiedSnippet")}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}
