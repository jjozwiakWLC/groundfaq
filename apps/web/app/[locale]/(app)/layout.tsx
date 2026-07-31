import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/routing";
import { auth, signOut } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard-context";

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
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={ctx?.onboardingCompletedAt ? "/dashboard" : "/onboarding"}
              className="font-display shrink-0 text-lg font-semibold tracking-tight text-[var(--ink)]"
            >
              GroundFAQ
            </Link>
            {ctx?.tenantName ? (
              <span className="hidden min-w-0 truncate rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--muted)] sm:inline">
                {ctx.tenantName}
              </span>
            ) : null}
          </div>

          <nav className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/contact"
              className="hidden rounded-lg px-2.5 py-1.5 text-sm font-medium text-[var(--muted)] transition hover:bg-black/[0.03] hover:text-[var(--ink)] sm:inline"
            >
              {tApp("help")}
            </Link>
            <Link
              href="/pricing"
              className="hidden rounded-lg px-2.5 py-1.5 text-sm font-medium text-[var(--muted)] transition hover:bg-black/[0.03] hover:text-[var(--ink)] md:inline"
            >
              {tApp("pricing")}
            </Link>
            <div className="ml-1 flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--bg)] py-1 pl-1 pr-3">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--ink)] text-[11px] font-semibold text-white"
                aria-hidden
              >
                {initialsFromEmail(email)}
              </span>
              <div className="min-w-0 leading-tight">
                <p className="max-w-[10rem] truncate text-xs font-semibold text-[var(--ink)] sm:max-w-[14rem]">
                  {email}
                </p>
                {planLabel ? (
                  <p className="text-[11px] text-[var(--muted)]">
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
                className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-[var(--muted)] transition hover:bg-black/[0.03] hover:text-[var(--ink)]"
              >
                {t("signOut")}
              </button>
            </form>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 md:py-10">{children}</main>

      <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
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
