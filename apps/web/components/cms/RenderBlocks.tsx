import { RichTextContent } from "@/components/cms/RichTextContent";
import { HeroChatPreview } from "@/components/marketing/HeroChatPreview";
import { CTABand } from "@/components/site/CTABand";
import { FeatureGrid } from "@/components/site/FeatureGrid";
import { PageHero } from "@/components/site/PageHero";
import { PricingTable } from "@/components/site/PricingTable";
import { Steps } from "@/components/site/Steps";
import { TrustStrip } from "@/components/site/TrustStrip";

export type ChatLabels = {
  placeholder: string;
  sendLabel: string;
  statusConfirmed: string;
  statusPartial: string;
  statusUnknown: string;
  tryAgain: string;
  aiDisclosure: string;
};

type Cta = { label?: string | null; href?: string | null };

type Section = {
  blockType?: string | null;
  id?: string | null;
  headline?: string | null;
  subcopy?: string | null;
  heading?: string | null;
  primaryCta?: Cta | null;
  secondaryCta?: Cta | null;
  showLiveChat?: boolean | null;
  items?: unknown[] | null;
  plans?: unknown[] | null;
  content?: unknown;
};

export function RenderBlocks({
  sections,
  brandName,
  chatLabels,
}: {
  sections: Section[] | null | undefined;
  brandName: string;
  chatLabels: ChatLabels;
}) {
  if (!sections?.length) return null;

  return (
    <>
      {sections.map((section, index) => {
        const key = section.id ?? `${section.blockType}-${index}`;

        switch (section.blockType) {
          case "hero":
            return (
              <PageHero
                key={key}
                brandName={brandName}
                headline={section.headline}
                subcopy={section.subcopy}
                primaryCta={section.primaryCta}
                secondaryCta={section.secondaryCta}
                chat={
                  section.showLiveChat ? (
                    <HeroChatPreview
                      placeholder={chatLabels.placeholder}
                      sendLabel={chatLabels.sendLabel}
                      statusConfirmed={chatLabels.statusConfirmed}
                      statusPartial={chatLabels.statusPartial}
                      statusUnknown={chatLabels.statusUnknown}
                      tryAgain={chatLabels.tryAgain}
                    />
                  ) : undefined
                }
                disclosure={section.showLiveChat ? chatLabels.aiDisclosure : undefined}
              />
            );

          case "trustStrip":
            return (
              <TrustStrip
                key={key}
                heading={section.heading}
                items={
                  section.items as Array<{ label?: string | null }> | null | undefined
                }
              />
            );

          case "featureGrid":
            return (
              <FeatureGrid
                key={key}
                heading={section.heading}
                items={
                  section.items as Array<{
                    title?: string | null;
                    body?: string | null;
                    iconKey?: string | null;
                  }> | null | undefined
                }
              />
            );

          case "steps":
            return (
              <Steps
                key={key}
                heading={section.heading}
                items={
                  section.items as Array<{
                    title?: string | null;
                    body?: string | null;
                  }> | null | undefined
                }
              />
            );

          case "pricing":
            return (
              <PricingTable
                key={key}
                heading={section.heading}
                plans={
                  section.plans as Array<{
                    name?: string | null;
                    price?: string | null;
                    period?: string | null;
                    description?: string | null;
                    features?: Array<{ feature?: string | null }> | null;
                    cta?: Cta | null;
                    highlighted?: boolean | null;
                  }> | null | undefined
                }
              />
            );

          case "ctaBand":
            return (
              <CTABand
                key={key}
                heading={section.heading}
                subcopy={section.subcopy}
                primaryCta={section.primaryCta}
                secondaryCta={section.secondaryCta}
              />
            );

          case "richText":
            return section.content ? (
              <RichTextContent key={key} content={section.content} />
            ) : null;

          default:
            return null;
        }
      })}
    </>
  );
}
