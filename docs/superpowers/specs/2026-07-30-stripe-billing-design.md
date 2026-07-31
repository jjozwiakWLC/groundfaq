# Stripe Billing (Point 2) — Design Spec

**Date:** 2026-07-30  
**Status:** Approved (user: „leć z punktem 2”)  
**Constraint:** Reuse Stripe account/keys from middleeastimpact when available.

## Plans (aligned with landing USD)

| Plan | Monthly messages | Price |
| --- | --- | --- |
| `free` | 50 | $0 |
| `starter` | 5_000 | $49 |
| `growth` | unlimited (`null`) | $149 |

## Data

Extend `tenants`:

- `plan` text not null default `free`
- `stripe_customer_id` text nullable
- `stripe_subscription_id` text nullable
- `stripe_subscription_status` text nullable (`active`/`canceled`/…)

## API

- `POST /api/billing/checkout` — auth; body `{ plan: "starter"|"growth" }`; Stripe Checkout subscription; metadata `tenantId`+`plan`; success `/[locale]/dashboard?billing=success`
- `POST /api/billing/portal` — auth; Billing Portal return to dashboard
- `POST /api/stripe/webhook` — `checkout.session.completed`, `customer.subscription.updated|deleted`; update tenant plan/ids/status

Checkout uses `STRIPE_PRICE_ID_STARTER` / `STRIPE_PRICE_ID_GROWTH` when set; else inline `price_data` (USD recurring).

## Product wiring

- `getMessageLimit(plan)` + `isOverMessageLimit` uses tenant plan (not always 50)
- Dashboard usage card shows plan + Upgrade / Manage billing
- Limit banner CTA → checkout Starter

## Env

```
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID_STARTER=   # optional
STRIPE_PRICE_ID_GROWTH=    # optional
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=  # optional for future Elements
```

**Note:** Vercel CLI redacts MEI secrets in agent mode; keys must be pasted into GroundFAQ `.env` / `.env.local` manually.
