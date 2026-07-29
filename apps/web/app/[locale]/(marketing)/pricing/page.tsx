import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";

type Props = {
  params: Promise<{ locale: string }>;
};

const PLANS = ["free", "starter", "growth"] as const;

export default async function PricingPage({ params }: Props) {
  await params;
  const t = await getTranslations("Marketing.pricing");

  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="font-display text-3xl tracking-tight text-[var(--ink)] md:text-4xl">
        {t("title")}
      </h1>
      <p className="mt-3 max-w-2xl text-[var(--muted-on-light)]">{t("subtitle")}</p>

      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {PLANS.map((plan) => (
          <article
            key={plan}
            className="flex flex-col border-t-2 border-[var(--lime)] pt-5"
          >
            <p className="font-display text-lg tracking-tight text-[var(--ink)]">
              {t(`${plan}.name`)}
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">
              {t(`${plan}.price`)}
            </p>
            <p className="mt-3 flex-1 text-sm text-[var(--muted-on-light)]">
              {t(`${plan}.description`)}
            </p>
            <div className="mt-6">
              <Button
                asChild
                variant={plan === "growth" ? "default" : "ghost"}
                size="sm"
              >
                <a
                  href={`mailto:hello@groundfaq.app?subject=${encodeURIComponent(t(`${plan}.mailtoSubject`))}`}
                >
                  {t(`${plan}.cta`)}
                </a>
              </Button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
