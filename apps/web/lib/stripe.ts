import Stripe from "stripe";

let stripe: Stripe | null = null;

export function hasStripe(): boolean {
  return !!process.env.STRIPE_SECRET_KEY?.trim();
}

export function getStripe(): Stripe {
  if (!stripe) {
    const key = process.env.STRIPE_SECRET_KEY?.trim();
    if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");
    stripe = new Stripe(key);
  }
  return stripe;
}

export function stripePriceIdForPlan(plan: "starter" | "growth"): string | undefined {
  const key = plan === "starter" ? "STRIPE_PRICE_ID_STARTER" : "STRIPE_PRICE_ID_GROWTH";
  return process.env[key]?.trim() || undefined;
}
