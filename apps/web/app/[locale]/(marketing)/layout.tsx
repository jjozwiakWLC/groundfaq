import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { Locale } from "@/i18n/routing";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function MarketingLayout({ children, params }: Props) {
  const { locale } = await params;

  return (
    <div className="flex min-h-full flex-col bg-[var(--paper)]">
      <SiteHeader locale={locale as Locale} />
      <div className="flex-1">{children}</div>
      <SiteFooter locale={locale as Locale} />
    </div>
  );
}
