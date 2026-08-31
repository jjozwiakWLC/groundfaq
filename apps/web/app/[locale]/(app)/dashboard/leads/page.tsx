import { and, desc, eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { leads } from "@groundfaq/db";
import { Link, redirect } from "@/i18n/routing";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function LeadsPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations("Dashboard.leads");
  const ctx = await getDashboardContext();

  if (!ctx) {
    return redirect({ href: "/login", locale });
  }

  const rows = await db
    .select()
    .from(leads)
    .where(and(eq(leads.tenantId, ctx.tenantId), eq(leads.agentId, ctx.agentId)))
    .orderBy(desc(leads.createdAt))
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("description")}</p>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-[var(--rule)] rounded-lg border border-[var(--rule)] bg-[var(--surface)]">
          {rows.map((lead) => (
            <li key={lead.id} className="space-y-1 px-4 py-3">
              <p className="text-sm font-medium text-[var(--ink)]">{lead.summary}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                {lead.email ? <span>{lead.email}</span> : null}
                {lead.phone ? <span>{lead.phone}</span> : null}
                <span>{lead.createdAt.toLocaleString(locale)}</span>
                {lead.conversationId ? (
                  <Link
                    href={`/dashboard/conversations/${lead.conversationId}`}
                    className="text-blue-600 hover:underline"
                  >
                    {t("viewConversation")}
                  </Link>
                ) : null}
              </div>
              {lead.note ? <p className="text-sm text-[var(--muted)]">{lead.note}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
