import { getTranslations } from "next-intl/server";

type Props = {
  params: Promise<{ locale: string }>;
};

const PLANS = ["free", "starter", "growth"] as const;

export default async function PricingPage({ params }: Props) {
  await params;
  const t = await getTranslations("Marketing.pricing");

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="max-w-2xl space-y-3">
        <h1 className="text-3xl font-bold text-slate-900">{t("title")}</h1>
        <p className="text-slate-600">{t("subtitle")}</p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {PLANS.map((plan) => (
          <article
            key={plan}
            className="flex flex-col rounded-xl border border-slate-200 p-6"
          >
            <h2 className="text-lg font-semibold text-slate-900">{t(`${plan}.name`)}</h2>
            <p className="mt-2 text-2xl font-bold text-slate-900">{t(`${plan}.price`)}</p>
            <p className="mt-2 flex-1 text-sm text-slate-600">{t(`${plan}.description`)}</p>
            <a
              href={`mailto:hello@groundfaq.app?subject=${encodeURIComponent(t(`${plan}.mailtoSubject`))}`}
              className="mt-6 block rounded-lg border border-slate-300 px-4 py-2 text-center text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              {t(`${plan}.cta`)}
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
