import { and, desc, eq, inArray } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { conversations, messages } from "@groundfaq/db";
import { redirect } from "@/i18n/routing";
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

  const assistantMessages =
    conversationIds.length > 0
      ? await db
          .select()
          .from(messages)
          .where(
            and(inArray(messages.conversationId, conversationIds), eq(messages.role, "assistant"))
          )
          .orderBy(desc(messages.createdAt))
      : [];

  const latestStatusByConversation = new Map<string, string>();
  for (const message of assistantMessages) {
    if (!latestStatusByConversation.has(message.conversationId) && message.status) {
      latestStatusByConversation.set(message.conversationId, message.status);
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
            return (
              <li
                key={conversation.id}
                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-mono text-xs text-slate-500">{conversation.id}</p>
                  <p className="text-sm text-slate-700">
                    {t("updated")}: {conversation.updatedAt.toLocaleString(locale)}
                  </p>
                </div>
                {status ? (
                  <StatusBadge status={status} labels={statusLabels} />
                ) : (
                  <span className="text-xs text-slate-400">{t("noReply")}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
