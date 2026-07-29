import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { HeroStage } from "@/components/marketing/HeroStage";
import { HeroChatPreview } from "@/components/marketing/HeroChatPreview";
import { ProblemSection } from "@/components/marketing/sections/ProblemSection";
import { HowSection } from "@/components/marketing/sections/HowSection";
import { WhoSection } from "@/components/marketing/sections/WhoSection";
import { ProofSection } from "@/components/marketing/sections/ProofSection";
import { PricingStrip } from "@/components/marketing/sections/PricingStrip";
import { FinalCta } from "@/components/marketing/sections/FinalCta";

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
    <main>
      <HeroStage
        brand={t("brand")}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <>
            <Button asChild>
              <Link href="/register">{t("ctaRegister")}</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/demo">{t("ctaDemo")}</Link>
            </Button>
          </>
        }
        chat={
          <HeroChatPreview
            placeholder={t("chatPlaceholder")}
            sendLabel={t("chatSend")}
            statusConfirmed={t("statusConfirmed")}
            statusPartial={t("statusPartial")}
            statusUnknown={t("statusUnknown")}
            tryAgain={t("chatError")}
          />
        }
        disclosure={t("aiDisclosure")}
      />

      <div className="mx-auto max-w-6xl px-5">
        <ProblemSection
          title={t("problemTitle")}
          lede={t("problemLede")}
          item1Title={t("problem1Title")}
          item1Body={t("problem1Body")}
          item2Title={t("problem2Title")}
          item2Body={t("problem2Body")}
        />
        <HowSection
          title={t("howTitle")}
          lede={t("howLede")}
          step1Title={t("how1Title")}
          step1Body={t("how1Body")}
          step2Title={t("how2Title")}
          step2Body={t("how2Body")}
          step3Title={t("how3Title")}
          step3Body={t("how3Body")}
        />
        <WhoSection
          title={t("whoTitle")}
          lede={t("whoLede")}
          who1={t("who1")}
          who2={t("who2")}
          who3={t("who3")}
          who4={t("who4")}
        />
        <ProofSection
          title={t("proofTitle")}
          lede={t("proofLede")}
          item1Title={t("proof1Title")}
          item1Body={t("proof1Body")}
          item2Title={t("proof2Title")}
          item2Body={t("proof2Body")}
          item3Title={t("proof3Title")}
          item3Body={t("proof3Body")}
        />
        <PricingStrip
          title={t("pricingTitle")}
          lede={t("pricingLede")}
          free={{
            name: t("planFreeName"),
            price: t("planFreePrice"),
            body: t("planFreeBody"),
            cta: t("planFreeCta"),
            href: "/register",
            primary: true,
          }}
          starter={{
            name: t("planStarterName"),
            price: t("planStarterPrice"),
            body: t("planStarterBody"),
            cta: t("planStarterCta"),
            href: "/pricing",
          }}
          growth={{
            name: t("planGrowthName"),
            price: t("planGrowthPrice"),
            body: t("planGrowthBody"),
            cta: t("planGrowthCta"),
            href: "/pricing",
          }}
        />
        <FinalCta
          title={t("finalTitle")}
          lede={t("finalLede")}
          ctaRegister={t("ctaRegister")}
          ctaDemo={t("ctaDemo")}
        />
      </div>
    </main>
  );
}
