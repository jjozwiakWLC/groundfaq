import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { agents, memberships, tenants } from "@groundfaq/db";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { WidgetInstallSnippet } from "./widget-install-snippet";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export default async function DashboardPage() {
  const t = await getTranslations("Dashboard");
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  const [membership] = await db
    .select({ tenantId: memberships.tenantId })
    .from(memberships)
    .where(eq(memberships.userId, session.user.id))
    .limit(1);

  const tenant = membership
    ? (await db.select().from(tenants).where(eq(tenants.id, membership.tenantId)).limit(1))[0]
    : undefined;

  const agent = membership
    ? (await db.select().from(agents).where(eq(agents.tenantId, membership.tenantId)).limit(1))[0]
    : undefined;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">{t("title")}</h1>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{t("tenant")}</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-900">{tenant?.name ?? "—"}</dd>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{t("agent")}</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-900">{agent?.name ?? "—"}</dd>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 sm:col-span-2">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{t("widgetKey")}</dt>
          <dd className="mt-1 break-all font-mono text-sm text-slate-700">{agent?.widgetKey ?? "—"}</dd>
        </div>
      </dl>

      {agent?.widgetKey ? (
        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">{t("installTitle")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t("installDescription")}</p>
          <div className="mt-4">
            <WidgetInstallSnippet
              appUrl={appUrl}
              widgetKey={agent.widgetKey}
              copyLabel={t("copySnippet")}
              copiedLabel={t("copiedSnippet")}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}
