import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export async function MarketingNav() {
  const t = await getTranslations("Marketing.nav");
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[var(--bg-dark)]/80 backdrop-blur">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4"
        aria-label="Primary"
      >
        <Link href="/" className="font-display text-xl font-semibold text-white">
          GroundFAQ
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/pricing" className="text-sm text-white/80 hover:text-white">
            {t("pricing")}
          </Link>
          <Link href="/demo" className="text-sm text-white/80 hover:text-white">
            {t("demo")}
          </Link>
          {session?.user ? (
            <Button asChild>
              <Link href="/dashboard">{t("dashboard")}</Link>
            </Button>
          ) : (
            <>
              <Link href="/login" className="text-sm text-white/80 hover:text-white">
                {t("login")}
              </Link>
              <Button asChild>
                <Link href="/register">{t("register")}</Link>
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
