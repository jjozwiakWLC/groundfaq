import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { tenants, users } from "@groundfaq/db";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getDashboardContext } from "@/lib/dashboard-context";
import {
  isPaidPlanId,
  PLAN_PRICES_USD_CENTS,
  PLAN_PRODUCT_NAMES,
  type PaidPlanId,
} from "@/lib/plans";
import { getStripe, hasStripe, stripePriceIdForPlan } from "@/lib/stripe";

const bodySchema = z.object({
  plan: z.enum(["starter", "growth"]),
  locale: z.string().min(2).max(5).optional(),
});

export async function POST(request: Request) {
  if (!hasStripe()) {
    return NextResponse.json({ error: "payments_not_configured" }, { status: 503 });
  }

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const ctx = await getDashboardContext();
  if (!ctx) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !isPaidPlanId(parsed.data.plan)) {
    return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  }

  const plan = parsed.data.plan as PaidPlanId;
  const locale = parsed.data.locale ?? "en";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3332";

  const [tenant] = await db.select().from(tenants).where(eq(tenants.id, ctx.tenantId)).limit(1);
  if (!tenant) {
    return NextResponse.json({ error: "tenant_not_found" }, { status: 404 });
  }

  const [user] = await db.select().from(users).where(eq(users.id, ctx.userId)).limit(1);
  const stripe = getStripe();

  let customerId = tenant.stripeCustomerId ?? undefined;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user?.email,
      name: tenant.name,
      metadata: { tenantId: tenant.id },
    });
    customerId = customer.id;
    await db
      .update(tenants)
      .set({ stripeCustomerId: customerId })
      .where(eq(tenants.id, tenant.id));
  }

  const priceId = stripePriceIdForPlan(plan);
  const lineItems = priceId
    ? [{ price: priceId, quantity: 1 }]
    : [
        {
          price_data: {
            currency: "usd",
            unit_amount: PLAN_PRICES_USD_CENTS[plan],
            recurring: { interval: "month" as const },
            product_data: { name: PLAN_PRODUCT_NAMES[plan] },
          },
          quantity: 1,
        },
      ];

  try {
    const checkout = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: lineItems,
      allow_promotion_codes: true,
      success_url: `${appUrl}/${locale}/onboarding?billing=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/${locale}/onboarding?billing=cancelled`,
      metadata: {
        tenantId: tenant.id,
        plan,
      },
      subscription_data: {
        metadata: {
          tenantId: tenant.id,
          plan,
        },
      },
    });

    return NextResponse.json({ url: checkout.url });
  } catch (error) {
    console.error("[billing/checkout]", error);
    return NextResponse.json({ error: "checkout_failed" }, { status: 500 });
  }
}
