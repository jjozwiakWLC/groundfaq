# Checkout + interactive onboarding + crawl caps

**Date:** 2026-07-31  
**Status:** Approved (2026-07-31 — Free escape hatch: yes)  
**Scope:** Sprint A only (user chose path A + crawl cost control)

## Goals

1. **Real Checkout path for testing:** Register → Stripe Checkout (Starter) with promotion codes → paid/synced plan.
2. **Interactive onboarding:** After checkout (or if already paid), guided flow that feels alive — especially URL crawl with processing states.
3. **Cost guardrails:** Cap crawl pages/sources so a 100k-SKU store cannot burn AI budget on Starter/Free.

**Non-goals (this sprint):** EN-only, full SEO rewrite, blog overhaul (see `2026-07-31-backlog-en-seo-blog.md`). Forever-free beta coupons (promo is Stripe test-only).

## Approaches considered

| | Approach | Pros | Cons |
|---|----------|------|------|
| 1 | Soft prompt after register (“Upgrade to continue onboarding”) | Less friction for Free | Easy to skip Checkout; weak for testing paid path |
| **2 (recommended)** | **Register → force Checkout Starter → onboarding** | Matches user choice A; exercises promo 100%; clear paid funnel | Free self-serve becomes secondary; need Skip? decision |
| 3 | Dual: Free can onboard lightly; paid unlocks deeper crawl | Flexible | More branching; slower to ship |

**Recommendation:** Approach **2**, with escape hatch **approved:** **“Continue on Free (50 msgs)”** under Checkout CTA (primary CTA remains Checkout).

## Happy path

```text
/register
  → create user + tenant (plan=free) + agent
  → redirect /onboarding/checkout  (not /dashboard)
       → CTA “Start Starter — $49/mo” → POST /api/billing/checkout { plan: "starter" }
       → Stripe Checkout (allow_promotion_codes: true)  // paste 100% test code in Stripe UI
       → success → /onboarding?billing=success&session_id=…
            → billing sync (existing)
            → step wizard:
                 1. Welcome (plan confirmed)
                 2. Add site URL → enqueue crawl
                 3. Processing (poll source status: pending → crawling → ready|error)
                 4. Brand / welcome message (optional short)
                 5. Install snippet + “Open dashboard”
            → mark tenants.onboardingCompletedAt
```

Promo 100%: created only in **Stripe Dashboard** (test mode coupon + promotion code). App does not hardcode the code; Checkout already has `allow_promotion_codes: true`. Sync must accept `payment_status: no_payment_required` (verify/tests).

## Interactive onboarding UX

Route: `/[locale]/onboarding` (app shell without full dashboard nav, or slim progress header).

**Steps (single page wizard or query `?step=`):**

1. **Checkout gate** — if `plan === free` and no active subscription → show Checkout CTA (+ Free escape).
2. **Add URL** — same validation as sources API; on submit show optimistic “Queued…”.
3. **Processing** — poll `GET` source status every 2s (or reuse existing list):
   - `pending` → “Queued”
   - `crawling` → “Crawling pages… (N so far)” if worker exposes count; else indeterminate progress
   - `ready` → “Indexed — ready to chat”
   - `error` → humanized error + retry
4. **Try it** — optional mini chat against their widget key (or deep-link demo-style preview).
5. **Install** — existing widget snippet + Done.

**Data:** `tenants.onboarding_completed_at` timestamptz nullable. Gate: unfinished onboarding → prefer `/onboarding` over `/dashboard` (except billing portal return, settings if needed).

## Crawl / indexing caps (cost control)

Add plan limits in `lib/plans.ts` (enforced in web enqueue + worker):

| Plan | Max URL sources | Max pages per crawl | Max file sources (MVP) |
|------|-----------------|---------------------|------------------------|
| free | 1 | 25 | 1 |
| starter | 5 | 100 | 5 |
| growth | 50 | 500 | 50 |

- Worker already has `MAX_PAGES` (e.g. 40) — make it **plan-aware** via job payload `maxPages`.
- Reject additional sources at API with clear error: “Starter indexes up to 100 pages per site. Upgrade or narrow the crawl.”
- Product copy later (backlog): ecommerce with huge catalogs should start from `/help` or `/faq`, not full `/products`.

## Stripe / analytics

- Keep webhook + `/api/billing/sync`.
- Fire `billingSuccess(plan)` after sync on onboarding return.
- Document: create Stripe test coupon 100% off forever (or once) + promotion code e.g. `GROUNDFAQTEST` for local/prod test only — **not** marketed publicly.

### Manual: 100% test coupon (Stripe Dashboard → Test mode)

1. **Product catalog → Coupons → Create** — Percent off `100`, Duration `forever` (or `once`).
2. **Promotion codes → Create** — code e.g. `GROUNDFAQTEST`, link to that coupon.
3. Register → Checkout Starter → **Add promotion code** → complete.
4. Land on `/onboarding` with `plan=starter` (sync or webhook).

## Success criteria

- [ ] New signup lands on checkout/onboarding, not empty dashboard.
- [ ] 100% Stripe promo completes Checkout → tenant `plan=starter`.
- [ ] Adding URL shows live processing states until ready/error.
- [ ] Free/Starter cannot enqueue unbounded crawl of a mega-catalog.
- [ ] Completing wizard sets `onboardingCompletedAt` and opens dashboard.

## Out of scope

- PL removal, SEO rewrite, blog (backlog doc).
- Embedded Stripe Elements (hosted Checkout is enough).
- Auto-detecting “this is a 100k product store” beyond page caps.
