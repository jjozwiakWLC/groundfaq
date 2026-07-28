import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";

type Props = {
  children: React.ReactNode;
};

export default async function MarketingLayout({ children }: Props) {
  const t = await getTranslations("Marketing.nav");

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-sm font-semibold text-slate-900">
            GroundFAQ
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/pricing" className="text-slate-600 hover:text-slate-900">
              {t("pricing")}
            </Link>
            <Link href="/demo" className="text-slate-600 hover:text-slate-900">
              {t("demo")}
            </Link>
            <Link href="/login" className="text-slate-600 hover:text-slate-900">
              {t("login")}
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-slate-900 px-3 py-1.5 font-medium text-white hover:bg-slate-800"
            >
              {t("register")}
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
