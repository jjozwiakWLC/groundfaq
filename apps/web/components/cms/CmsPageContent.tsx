import { RenderBlocks } from "@/components/cms/RenderBlocks";
import { loadMarketingPage } from "@/lib/cms/marketingPage";
import type { Locale } from "@/i18n/routing";

export async function CmsPageContent({ slug, locale }: { slug: string; locale: Locale }) {
  const { page, settings, chatLabels } = await loadMarketingPage(slug, locale);

  return (
    <RenderBlocks
      sections={page?.sections ?? []}
      brandName={settings.brandName ?? "GroundFAQ"}
      chatLabels={chatLabels}
    />
  );
}
