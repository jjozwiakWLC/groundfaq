import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/routing";
import { auth } from "@/lib/auth";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function MarketingHomePage({ params }: Props) {
  const { locale } = await params;
  const session = await auth();

  if (session?.user) {
    return redirect({ href: "/dashboard", locale });
  }

  const t = await getTranslations("Marketing.home");

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <section className="max-w-2xl space-y-6">
        <p className="text-sm font-medium uppercase tracking-wide text-teal-700">{t("eyebrow")}</p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">{t("title")}</h1>
        <p className="text-lg text-slate-600">{t("subtitle")}</p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/demo"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            {t("ctaDemo")}
          </Link>
          <Link
            href="/register"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50"
          >
            {t("ctaRegister")}
          </Link>
        </div>
      </section>

      <section className="mt-20 grid gap-8 sm:grid-cols-3">
        <article className="rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900">{t("feature1Title")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t("feature1Body")}</p>
        </article>
        <article className="rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900">{t("feature2Title")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t("feature2Body")}</p>
        </article>
        <article className="rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900">{t("feature3Title")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t("feature3Body")}</p>
        </article>
      </section>
    </div>
  );
}
