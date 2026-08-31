import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/routing";
import { auth, signOut } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard-context";
import { BrandMark } from "@/components/site/BrandMark";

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

  const ctx = await getDashboardContext();
  const t = await getTranslations("Dashboard");
  const tApp = await getTranslations("AppShell");
  const email = session.user.email ?? "";
  const planLabel = ctx?.plan ? ctx.plan.charAt(0).toUpperCase() + ctx.plan.slice(1) : null;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)]">
      <header className="sticky top-0 z-40 border-b border-[var(--ink)] bg-[var(--paper)]/92 backdrop-blur-[2px]">
        <div className="frame flex h-14 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark href={ctx?.onboardingCompletedAt ? "/dashboard" : "/onboarding"} />
            {ctx?.tenantName ? (
              <span className="hidden min-w-0 truncate border border-[var(--rule)] px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)] sm:inline">
                {ctx.tenantName}
              </span>
            ) : null}
          </div>

          <nav className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/contact"
              className="hidden px-2.5 py-1.5 text-sm text-[var(--muted)] transition hover:text-[var(--ink)] sm:inline"
            >
              {tApp("help")}
            </Link>
            <Link
              href="/pricing"
              className="hidden px-2.5 py-1.5 text-sm text-[var(--muted)] transition hover:text-[var(--ink)] md:inline"
            >
              {tApp("pricing")}
            </Link>
            <div className="ml-1 flex items-center gap-2.5 border border-[var(--rule)] bg-[var(--surface)] py-1 pl-1 pr-3">
              <span
                className="flex h-7 w-7 items-center justify-center bg-[var(--ink)] font-mono text-[11px] font-semibold text-[var(--paper)]"
                aria-hidden
              >
                {initialsFromEmail(email)}
              </span>
              <div className="min-w-0 leading-tight">
                <p className="max-w-[10rem] truncate text-xs font-semibold text-[var(--ink)] sm:max-w-[14rem]">
                  {email}
                </p>
                {planLabel ? (
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted)]">
                    {tApp("plan", { plan: planLabel })}
                  </p>
                ) : null}
              </div>
            </div>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: `/${locale}/login` });
              }}
            >
              <button
                type="submit"
                className="px-2.5 py-1.5 text-sm text-[var(--muted)] transition hover:text-[var(--ink)]"
              >
                {t("signOut")}
              </button>
            </form>
          </nav>
        </div>
      </header>

      <main className="frame flex-1 py-8 md:py-10">{children}</main>

      <footer className="mt-auto border-t border-[var(--ink)] bg-[var(--paper-deep)]">
        <div className="frame flex flex-col gap-3 py-6 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} GroundFAQ</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/" className="transition hover:text-[var(--ink)]">
              {tApp("footerHome")}
            </Link>
            <Link href="/security" className="transition hover:text-[var(--ink)]">
              {tApp("footerSecurity")}
            </Link>
            <Link href="/contact" className="transition hover:text-[var(--ink)]">
              {tApp("footerContact")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function initialsFromEmail(email: string): string {
  const local = email.split("@")[0]?.trim() || "?";
  const parts = local.split(/[._\-\s]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return local.slice(0, 2).toUpperCase();
}
