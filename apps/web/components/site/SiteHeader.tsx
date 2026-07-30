import { auth } from "@/lib/auth";
import { getSiteSettings } from "@/lib/cms/getSiteSettings";
import type { Locale } from "@/i18n/routing";
import { SiteHeaderClient } from "./SiteHeaderClient";

export async function SiteHeader({ locale }: { locale: Locale }) {
  const [settings, session] = await Promise.all([
    getSiteSettings(locale),
    auth(),
  ]);

  return (
    <SiteHeaderClient
      brandName={settings.brandName ?? "GroundFAQ"}
      nav={settings.nav ?? []}
      locale={locale}
      isLoggedIn={!!session?.user}
    />
  );
}
