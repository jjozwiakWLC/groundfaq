import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { agents } from "@groundfaq/db";
import { redirect } from "@/i18n/routing";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";
import { AgentSettingsForm } from "./agent-settings-form";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function SettingsPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations("Dashboard.settings");
  const ctx = await getDashboardContext();

  if (!ctx) {
    return redirect({ href: "/login", locale });
  }

  const [agent] = await db.select().from(agents).where(eq(agents.id, ctx.agentId)).limit(1);

  if (!agent) {
    return redirect({ href: "/dashboard", locale });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("description")}</p>
      </div>

      <section className="rounded-lg border border-[var(--rule)] bg-[var(--surface)] p-6">
        <AgentSettingsForm
          locale={locale}
          agentName={agent.name}
          strictMode={agent.strictMode}
          brandColor={agent.brandColor ?? "#0F766E"}
          smallTalkEnabled={agent.smallTalkEnabled}
          suggestedQuestions={agent.suggestedQuestions ?? []}
          citationMode={agent.citationMode ?? "inline_collapsed"}
          displayName={agent.displayName ?? ""}
          logoUrl={agent.logoUrl ?? ""}
          widgetPosition={agent.widgetPosition ?? "bottom-right"}
          headerSubtitle={agent.headerSubtitle ?? ""}
          welcomeMessage={agent.welcomeMessage ?? ""}
          leadFormEnabled={agent.leadFormEnabled}
        />
      </section>
    </div>
  );
}
