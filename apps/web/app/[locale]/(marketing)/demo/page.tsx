import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { agents } from "@groundfaq/db";
import { db } from "@/lib/db";
import { DEMO_WIDGET_KEY } from "@/scripts/demo-constants";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

async function resolveDemoWidgetKey(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_DEMO_WIDGET_KEY?.trim();
  if (configured) {
    return configured;
  }

  const [agent] = await db
    .select({ widgetKey: agents.widgetKey })
    .from(agents)
    .where(eq(agents.widgetKey, DEMO_WIDGET_KEY))
    .limit(1);

  return agent?.widgetKey ?? DEMO_WIDGET_KEY;
}

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function DemoPage({ params }: Props) {
  await params;
  const t = await getTranslations("Marketing.demo");
  const widgetKey = await resolveDemoWidgetKey();

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">{t("title")}</h1>
        <p className="text-slate-600">{t("subtitle")}</p>
        <p className="text-sm text-slate-500">{t("hint")}</p>
      </div>

      <section className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-8">
        <p className="text-sm text-slate-600">{t("tryQuestions")}</p>
        <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-slate-700">
          <li>{t("sampleQ1")}</li>
          <li>{t("sampleQ2")}</li>
          <li>{t("sampleQ3")}</li>
        </ul>
      </section>

      <script
        src={`${appUrl}/widget.js`}
        data-widget-key={widgetKey}
        data-api-base={appUrl}
        async
      />
    </div>
  );
}
