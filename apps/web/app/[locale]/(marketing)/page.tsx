import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/routing";
import { RenderBlocks } from "@/components/cms/RenderBlocks";
import { getPageBySlug } from "@/lib/cms/getPage";
import { getSiteSettings } from "@/lib/cms/getSiteSettings";
import { auth } from "@/lib/auth";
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
  const session = await auth();

  if (session?.user) {
    return redirect({ href: "/dashboard", locale });
  }

  const [page, settings, t] = await Promise.all([
    getPageBySlug("home", locale as Locale),
    getSiteSettings(locale as Locale),
    getTranslations("Marketing.home"),
  ]);

  const chatLabels = {
    placeholder: t("chatPlaceholder"),
    sendLabel: t("chatSend"),
    statusConfirmed: t("statusConfirmed"),
    statusPartial: t("statusPartial"),
    statusUnknown: t("statusUnknown"),
    tryAgain: t("chatError"),
    aiDisclosure: t("aiDisclosure"),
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
