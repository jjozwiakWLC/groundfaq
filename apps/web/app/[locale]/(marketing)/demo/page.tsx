import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { agents } from "@groundfaq/db";
import { db } from "@/lib/db";
import { DEMO_WIDGET_KEY } from "@/scripts/demo-constants";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3332";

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

const SAMPLE_QUESTIONS = ["sampleQ1", "sampleQ2", "sampleQ3"] as const;

export default async function DemoPage({ params }: Props) {
  await params;
  const t = await getTranslations("Marketing.demo");
  const widgetKey = await resolveDemoWidgetKey();

  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="font-display text-3xl tracking-tight text-[var(--ink)] md:text-4xl">
        {t("title")}
      </h1>
      <p className="mt-3 max-w-2xl text-[var(--muted-on-light)]">{t("subtitle")}</p>
      <p className="mt-6 max-w-2xl text-sm text-[var(--muted-on-light)]">{t("hint")}</p>

      <section className="mt-10 border-t border-[var(--border-light)] pt-10">
        <p className="font-display text-lg tracking-tight text-[var(--ink)]">
          {t("tryQuestions")}
        </p>
        <ul className="mt-4 space-y-3">
          {SAMPLE_QUESTIONS.map((key) => (
            <li key={key} className="flex items-start gap-3 text-[var(--ink)]">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--lime)]"
                aria-hidden
              />
              <span>{t(key)}</span>
            </li>
          ))}
        </ul>
      </section>

      <script
        src={`${appUrl}/widget.js`}
        data-widget-key={widgetKey}
        data-api-base={appUrl}
        async
      />
    </main>
  );
}
