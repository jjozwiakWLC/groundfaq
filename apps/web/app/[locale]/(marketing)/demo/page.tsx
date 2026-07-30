import type { Metadata } from "next";

import { CmsPageContent } from "@/components/cms/CmsPageContent";
import { DemoWidgetEmbed } from "@/components/marketing/DemoWidgetEmbed";
import { getPageBySlug } from "@/lib/cms/getPage";
import { pageMetadataFromPage } from "@/lib/cms/marketingPage";
import type { Locale } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySlug("demo", locale as Locale);
  return pageMetadataFromPage(page);
}

export default async function DemoPage({ params }: Props) {
  const { locale } = await params;

  return (
    <main>
      <CmsPageContent slug="demo" locale={locale as Locale} />
      <DemoWidgetEmbed />
    </main>
  );
}
