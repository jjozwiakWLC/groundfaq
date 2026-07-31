import { and, eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { sources } from "@groundfaq/db";
import { redirect } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import {
  reconcileTenantPlanFromStripe,
  syncCheckoutSessionForTenant,
} from "@/lib/billing/sync-checkout";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";
import { isPaidPlanId } from "@/lib/plans";
import { OnboardingWizard } from "./onboarding-wizard";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3332";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ billing?: string; session_id?: string }>;
};

export default async function OnboardingPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { billing, session_id: sessionId } = await searchParams;
  const session = await auth();
  const ctx = await getDashboardContext();

  if (!ctx || !session?.user?.email) {
    return redirect({ href: "/login", locale: locale as Locale });
  }

  // Prefer server-side sync: client useEffect often missed after Stripe redirect.
  if (sessionId) {
    await syncCheckoutSessionForTenant(ctx.tenantId, sessionId);
  }

  // Recover missed syncs (webhook empty locally; user reopened /onboarding).
  const reconciled = await reconcileTenantPlanFromStripe(ctx.tenantId);
  const plan = reconciled ?? ctx.plan;

  if (ctx.onboardingCompletedAt && !sessionId) {
    return redirect({ href: "/dashboard", locale: locale as Locale });
  }

  await getTranslations("Onboarding");

  const [readySource] = await db
    .select({ id: sources.id })
    .from(sources)
    .where(
      and(
        eq(sources.tenantId, ctx.tenantId),
        eq(sources.agentId, ctx.agentId),
        eq(sources.status, "ready")
      )
    )
    .limit(1);

  return (
    <OnboardingWizard
      agentId={ctx.agentId}
      widgetKey={ctx.widgetKey}
      appUrl={appUrl}
      initialPlan={plan}
      sessionId={sessionId}
      billingFlag={billing}
      userEmail={session.user.email}
      tenantName={ctx.tenantName}
      planAlreadyPaid={isPaidPlanId(plan)}
      hasReadySource={Boolean(readySource)}
    />
  );
}
