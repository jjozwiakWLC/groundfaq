import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { auth, signOut } from "@/lib/auth";
import { redirect } from "@/i18n/routing";
import { DashboardNav } from "./dashboard/dashboard-nav";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function AppLayout({ children, params }: Props) {
  const { locale } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    return redirect({ href: "/login", locale });
  }

  const t = await getTranslations("Dashboard");

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <Link href="/dashboard" className="text-sm font-semibold text-slate-900">
          GroundFAQ
        </Link>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: `/${locale}/login` });
          }}
        >
          <button type="submit" className="text-sm text-slate-500 transition hover:text-slate-800">
            {t("signOut")}
          </button>
        </form>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-10">
        <DashboardNav />
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
