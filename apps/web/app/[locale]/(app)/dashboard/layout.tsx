import { redirect } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";
import { getDashboardContext } from "@/lib/dashboard-context";
import { DashboardNav } from "./dashboard-nav";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

/** All /dashboard/* routes require finished onboarding (or redirect to wizard). */
export default async function DashboardSectionLayout({ children, params }: Props) {
  const { locale } = await params;
  const ctx = await getDashboardContext();

  if (!ctx) {
    return redirect({ href: "/login", locale: locale as Locale });
  }

  if (!ctx.onboardingCompletedAt) {
    return redirect({ href: "/onboarding", locale: locale as Locale });
  }

  return (
    <>
      <DashboardNav />
      <div className="mt-8">{children}</div>
    </>
  );
}
