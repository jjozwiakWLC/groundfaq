import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { tenants } from "@groundfaq/db";
import { db } from "@/lib/db";
import { isPaidPlanId, type PaidPlanId, type PlanId } from "@/lib/plans";
import { getStripe, hasStripe } from "@/lib/stripe";

export type SyncResult =
  | { ok: true; plan: PlanId }
  | { ok: false; error: string; status?: number };

function planFromAmount(unitAmount: number | null | undefined): PaidPlanId {
  if (unitAmount === 14900) return "growth";
  if (unitAmount === 4900) return "starter";
  return "starter";
}

export function planFromSubscription(sub: Stripe.Subscription): PaidPlanId {
  const metaPlan = sub.metadata?.plan;
  if (metaPlan && isPaidPlanId(metaPlan)) return metaPlan;

  const priceId = sub.items.data[0]?.price?.id;
  if (priceId && priceId === process.env.STRIPE_PRICE_ID_STARTER?.trim()) return "starter";
  if (priceId && priceId === process.env.STRIPE_PRICE_ID_GROWTH?.trim()) return "growth";

  return planFromAmount(sub.items.data[0]?.price?.unit_amount);
}

export async function applySubscriptionToTenant(
  tenantId: string,
  sub: Stripe.Subscription,
  customerId: string
): Promise<PlanId> {
  const active = sub.status === "active" || sub.status === "trialing";
  const plan: PlanId = active ? planFromSubscription(sub) : "free";

  await db
    .update(tenants)
    .set({
      plan,
      stripeCustomerId: customerId,
      stripeSubscriptionId: sub.id,
      stripeSubscriptionStatus: sub.status,
    })
    .where(eq(tenants.id, tenantId));

  return plan;
}

/** Applies a completed Checkout Session to the tenant (local / no-webhook path). */
export async function syncCheckoutSessionForTenant(
  tenantId: string,
  sessionId: string
): Promise<SyncResult> {
  if (!hasStripe()) {
    return { ok: false, error: "payments_not_configured", status: 503 };
  }

  try {
    const checkout = await getStripe().checkout.sessions.retrieve(sessionId, {
      expand: ["subscription"],
    });

    if (checkout.metadata?.tenantId !== tenantId) {
      return { ok: false, error: "tenant_mismatch", status: 403 };
    }

    const paidOrFree =
      checkout.payment_status === "paid" ||
      checkout.payment_status === "no_payment_required";

    if (checkout.status !== "complete" && !paidOrFree) {
      return { ok: false, error: "not_complete", status: 400 };
    }

    const customerId =
      typeof checkout.customer === "string" ? checkout.customer : checkout.customer?.id;

    const subscriptionObj =
      typeof checkout.subscription === "object" && checkout.subscription
        ? checkout.subscription
        : null;
    const subscriptionId =
      typeof checkout.subscription === "string"
        ? checkout.subscription
        : subscriptionObj?.id;

    if (subscriptionId) {
      const sub =
        subscriptionObj ?? (await getStripe().subscriptions.retrieve(subscriptionId));
      const plan = await applySubscriptionToTenant(
        tenantId,
        sub,
        customerId ?? (typeof sub.customer === "string" ? sub.customer : sub.customer.id)
      );
      return { ok: true, plan };
    }

    const planMeta = checkout.metadata?.plan;
    const plan: PlanId = planMeta && isPaidPlanId(planMeta) ? planMeta : "starter";

    await db
      .update(tenants)
      .set({
        plan,
        stripeCustomerId: customerId ?? undefined,
        stripeSubscriptionStatus: "active",
      })
      .where(eq(tenants.id, tenantId));

    return { ok: true, plan };
  } catch (error) {
    console.error("[billing/sync-checkout]", error);
    return { ok: false, error: "sync_failed", status: 500 };
  }
}

/**
 * If the tenant is still "free" but Stripe already has an active subscription
 * (missed webhook / client sync), pull plan from Stripe.
 */
export async function reconcileTenantPlanFromStripe(tenantId: string): Promise<PlanId | null> {
  if (!hasStripe()) return null;

  const [tenant] = await db.select().from(tenants).where(eq(tenants.id, tenantId)).limit(1);
  if (!tenant) return null;

  if (isPaidPlanId(tenant.plan) && tenant.stripeSubscriptionId) {
    return tenant.plan;
  }

  const customerId = tenant.stripeCustomerId;
  if (!customerId) return null;

  try {
    const stripe = getStripe();
    const list = await stripe.subscriptions.list({
      customer: customerId,
      status: "all",
      limit: 10,
    });
    const active = list.data.find((s) => s.status === "active" || s.status === "trialing");
    if (!active) return null;

    return await applySubscriptionToTenant(tenantId, active, customerId);
  } catch (error) {
    console.error("[billing/reconcile]", error);
    return null;
  }
}
