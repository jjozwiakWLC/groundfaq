import type { Metadata } from "next";

import { CmsPageContent } from "@/components/cms/CmsPageContent";
import { getPageBySlug } from "@/lib/cms/getPage";
import { pageMetadataFromPage } from "@/lib/cms/marketingPage";
import type { Locale } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySlug("how-it-works", locale as Locale);
  return pageMetadataFromPage(page);
}

export default async function HowItWorksPage({ params }: Props) {
  const { locale } = await params;

  return (
    <main>
      <CmsPageContent slug="how-it-works" locale={locale as Locale} />
    </main>
  );
}
