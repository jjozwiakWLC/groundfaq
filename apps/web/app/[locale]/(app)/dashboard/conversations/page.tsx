import { and, desc, eq, inArray } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { conversations, messages } from "@groundfaq/db";
import { Link, redirect } from "@/i18n/routing";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";
import { StatusBadge } from "../status-badge";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function ConversationsPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations("Dashboard.conversations");
  const tStatus = await getTranslations("Dashboard.status");
  const ctx = await getDashboardContext();

  if (!ctx) {
    return redirect({ href: "/login", locale });
  }

  const rows = await db
    .select()
    .from(conversations)
    .where(and(eq(conversations.tenantId, ctx.tenantId), eq(conversations.agentId, ctx.agentId)))
    .orderBy(desc(conversations.updatedAt))
    .limit(50);

  const conversationIds = rows.map((row) => row.id);

  const allMessages =
    conversationIds.length > 0
      ? await db
          .select()
          .from(messages)
          .where(inArray(messages.conversationId, conversationIds))
          .orderBy(desc(messages.createdAt))
      : [];

  const latestStatusByConversation = new Map<string, string>();
  const latestUserPreview = new Map<string, string>();

  for (const message of allMessages) {
    if (
      message.role === "assistant" &&
      message.status &&
      !latestStatusByConversation.has(message.conversationId)
    ) {
      latestStatusByConversation.set(message.conversationId, message.status);
    }
    if (message.role === "user" && !latestUserPreview.has(message.conversationId)) {
      const preview = message.content.trim().slice(0, 120);
      latestUserPreview.set(message.conversationId, preview || t("emptyPreview"));
    }
  }

  const statusLabels = {
    confirmed: tStatus("confirmed"),
    partial: tStatus("partial"),
    unknown: tStatus("unknown"),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{t("title")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t("description")}</p>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-slate-500">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {rows.map((conversation) => {
            const status = latestStatusByConversation.get(conversation.id);
            const preview = latestUserPreview.get(conversation.id) ?? t("emptyPreview");
            return (
              <li key={conversation.id}>
                <Link
                  href={`/dashboard/conversations/${conversation.id}`}
                  className="flex flex-col gap-2 px-4 py-3 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{preview}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {t("updated")}: {conversation.updatedAt.toLocaleString(locale)}
                    </p>
                  </div>
                  {status ? (
                    <StatusBadge status={status} labels={statusLabels} />
                  ) : (
                    <span className="text-xs text-slate-400">{t("noReply")}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
