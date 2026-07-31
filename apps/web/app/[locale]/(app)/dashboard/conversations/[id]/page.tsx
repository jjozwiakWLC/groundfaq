import { and, asc, eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { conversations, messages } from "@groundfaq/db";
import { Link, redirect } from "@/i18n/routing";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";
import { StatusBadge } from "../../status-badge";

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

type Citation = { url?: string; title?: string; quote?: string };

function parseCitations(raw: unknown): Citation[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((c): c is Citation => c !== null && typeof c === "object");
}

export default async function ConversationDetailPage({ params }: Props) {
  const { locale, id } = await params;
  const t = await getTranslations("Dashboard.conversations");
  const tStatus = await getTranslations("Dashboard.status");
  const ctx = await getDashboardContext();

  if (!ctx) {
    return redirect({ href: "/login", locale });
  }

  const [conversation] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.id, id),
        eq(conversations.tenantId, ctx.tenantId),
        eq(conversations.agentId, ctx.agentId)
      )
    )
    .limit(1);

  if (!conversation) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/conversations" className="text-sm text-blue-600 hover:underline">
          {t("backToList")}
        </Link>
        <p className="text-sm text-slate-600">{t("notFound")}</p>
      </div>
    );
  }

  const rows = await db
    .select()
    .from(messages)
    .where(
      and(eq(messages.conversationId, conversation.id), eq(messages.tenantId, ctx.tenantId))
    )
    .orderBy(asc(messages.createdAt));

  const statusLabels = {
    confirmed: tStatus("confirmed"),
    partial: tStatus("partial"),
    unknown: tStatus("unknown"),
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/conversations" className="text-sm text-blue-600 hover:underline">
          {t("backToList")}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">{t("title")}</h1>
        <p className="mt-1 text-xs text-slate-500">
          {t("visitor")}: {conversation.visitorId ?? "—"} ·{" "}
          {conversation.updatedAt.toLocaleString(locale)}
        </p>
      </div>

      <ul className="space-y-3">
        {rows.map((message) => {
          const citations = parseCitations(message.citations);
          const isUser = message.role === "user";
          return (
            <li
              key={message.id}
              className={`rounded-lg border px-4 py-3 ${
                isUser
                  ? "border-blue-100 bg-blue-50"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {message.role}
                </span>
                {message.status ? (
                  <StatusBadge status={message.status} labels={statusLabels} />
                ) : null}
              </div>
              <p className="whitespace-pre-wrap text-sm text-slate-800">{message.content}</p>
              {citations.length > 0 ? (
                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-medium text-slate-600">
                    {t("citations")} ({citations.length})
                  </summary>
                  <ul className="mt-2 space-y-1 text-xs text-slate-600">
                    {citations.map((cite, index) => (
                      <li key={`${cite.url ?? cite.title ?? "c"}-${index}`}>
                        {cite.url ? (
                          <a
                            href={cite.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            {cite.title || cite.url}
                          </a>
                        ) : (
                          <span>{cite.title || cite.quote || "—"}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
