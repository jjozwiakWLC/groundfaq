import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { CmsPageContent } from "@/components/cms/CmsPageContent";
import { ContactForm } from "@/components/site/ContactForm";
import { getPageBySlug } from "@/lib/cms/getPage";
import { pageMetadataFromPage } from "@/lib/cms/marketingPage";
import type { Locale } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySlug("contact", locale as Locale);
  return pageMetadataFromPage(page);
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations("Contact");

  return (
    <main>
      <CmsPageContent slug="contact" locale={locale as Locale} />
      <section className="border-t border-[var(--border)] bg-[var(--bg)] pb-16">
        <div className="mx-auto max-w-xl px-5">
          <h2 className="font-display text-2xl tracking-tight text-[var(--ink)]">
            {t("formTitle")}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{t("formSubtitle")}</p>
          <div className="mt-8">
            <ContactForm locale={locale} />
          </div>
        </div>
      </section>
    </main>
  );
}
