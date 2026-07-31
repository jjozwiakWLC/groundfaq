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
      <h1 className="text-2xl font-semibold text-slate-900">{t("title")}</h1>

      {billing === "success" ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {tBilling("success")}
        </div>
      ) : null}
      {billing === "cancelled" ? (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          {tBilling("cancelled")}
        </div>
      ) : null}

      {level !== "ok" ? (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            level === "limit"
              ? "border-rose-200 bg-rose-50 text-rose-900"
              : "border-amber-200 bg-amber-50 text-amber-950"
          }`}
          role="status"
        >
          {level === "limit" ? tUsage("limit") : tUsage("warn")}
        </div>
      ) : null}

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{t("tenant")}</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-900">{ctx.tenantName}</dd>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{t("agent")}</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-900">{ctx.agentName}</dd>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 sm:col-span-2">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{t("widgetKey")}</dt>
          <dd className="mt-1 break-all font-mono text-sm text-slate-700">{ctx.widgetKey}</dd>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 sm:col-span-2">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {tBilling("plan")}
          </dt>
          <dd className="mt-1 text-lg font-semibold capitalize text-slate-900">
            {tBilling(`plans.${plan}`)}
          </dd>
          <div className="mt-4">
            <BillingActions plan={plan} hasCustomer={Boolean(tenant?.stripeCustomerId)} />
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 sm:col-span-2">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {tUsage("title")}
          </dt>
          <dd className="mt-2">
            <p className="text-sm text-slate-700">
              {limit === null
                ? tUsage("unlimited", { used })
                : tUsage("description", { used, limit })}
            </p>
            {limit !== null ? (
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    level === "limit"
                      ? "bg-rose-500"
                      : level === "warn"
                        ? "bg-amber-500"
                        : "bg-blue-600"
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            ) : null}
          </dd>
        </div>
      </dl>

      {ctx.widgetKey ? (
        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">{t("installTitle")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t("installDescription")}</p>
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
