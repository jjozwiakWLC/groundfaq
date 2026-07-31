import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { AnalyticsNoscript, AnalyticsScripts } from "@/components/AnalyticsScripts";
import { CtaTracker } from "@/components/CtaTracker";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import "../globals.css";

export const metadata: Metadata = {
  title: "GroundFAQ",
  description: "A verified answer engine for service businesses.",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html lang={locale} className="h-full antialiased">
      <head>
        <AnalyticsScripts />
      </head>
      <body className="min-h-full">
        <AnalyticsNoscript />
        <CtaTracker />
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
