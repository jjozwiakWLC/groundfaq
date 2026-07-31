import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { RenderBlocks } from "@/components/cms/RenderBlocks";
import { getPageBySlug } from "@/lib/cms/getPage";
import { getSiteSettings } from "@/lib/cms/getSiteSettings";
import type { Locale } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySlug("home", locale as Locale);

  return {
    title: page?.seo?.metaTitle ?? page?.title ?? "GroundFAQ",
    description: page?.seo?.metaDescription ?? undefined,
  };
}

export default async function MarketingHomePage({ params }: Props) {
  const { locale } = await params;

  const [page, settings, t] = await Promise.all([
    getPageBySlug("home", locale as Locale),
    getSiteSettings(locale as Locale),
    getTranslations("Marketing.home"),
  ]);

  const chatLabels = {
    locale: "en" as const,
    placeholder: t("chatPlaceholder"),
    sendLabel: t("chatSend"),
    statusConfirmed: t("statusConfirmed"),
    statusPartial: t("statusPartial"),
    statusUnknown: t("statusUnknown"),
    sourcesLabel: t("sourcesLabel"),
    tryAgain: t("chatError"),
    usageLimitExceeded: t("usageLimitExceeded"),
    aiDisclosure: t("aiDisclosure"),
    freemiumHint: t("freemiumHint"),
  };

  return (
    <main>
      <RenderBlocks
        sections={page?.sections ?? []}
        brandName={settings.brandName ?? "GroundFAQ"}
        chatLabels={chatLabels}
      />
    </main>
  );
}
