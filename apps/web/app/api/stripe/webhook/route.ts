import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { tenants } from "@groundfaq/db";
import { applySubscriptionToTenant } from "@/lib/billing/sync-checkout";
import { db } from "@/lib/db";
import { isPaidPlanId } from "@/lib/plans";
import { getStripe, hasStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasStripe()) {
    return NextResponse.json({ error: "payments_not_configured" }, { status: 503 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json({ error: "webhook_not_configured" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "missing_signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const rawBody = await request.text();
    event = await getStripe().webhooks.constructEventAsync(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error("[stripe/webhook] signature", error);
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const tenantId = session.metadata?.tenantId;
        const planMeta = session.metadata?.plan;
        if (!tenantId) break;

        const customerId =
          typeof session.customer === "string" ? session.customer : session.customer?.id;
        const subscriptionId =
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription?.id;

        if (subscriptionId) {
          const sub = await getStripe().subscriptions.retrieve(subscriptionId);
          await applySubscriptionToTenant(
            tenantId,
            sub,
            customerId ?? (typeof sub.customer === "string" ? sub.customer : sub.customer.id)
          );
        } else if (planMeta && isPaidPlanId(planMeta)) {
          await db
            .update(tenants)
            .set({
              plan: planMeta,
              stripeCustomerId: customerId ?? undefined,
              stripeSubscriptionStatus: "active",
            })
            .where(eq(tenants.id, tenantId));
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const tenantId = sub.metadata?.tenantId;
        const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;

        if (tenantId) {
          await applySubscriptionToTenant(tenantId, sub, customerId);
          break;
        }

        const [tenant] = await db
          .select()
          .from(tenants)
          .where(eq(tenants.stripeCustomerId, customerId))
          .limit(1);
        if (tenant) {
          await applySubscriptionToTenant(tenant.id, sub, customerId);
        }
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error("[stripe/webhook] handler", error);
    return NextResponse.json({ error: "handler_error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
