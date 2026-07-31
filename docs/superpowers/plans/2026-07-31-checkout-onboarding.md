# Checkout + Interactive Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Register → Checkout Starter (promo codes + Free escape) → interactive onboarding with live crawl status, plus plan-aware crawl caps.

**Architecture:** Add `onboardingCompletedAt` on tenants; new `/[locale]/onboarding` wizard (slim shell). Register redirects to onboarding. Checkout gate when free; after sync, URL step polls source status. Worker/API enforce `maxPages` / source counts from `lib/plans.ts`.

**Tech Stack:** Next.js App Router, Stripe Checkout (existing), Drizzle, BullMQ crawl worker, Vitest.

**Spec:** `docs/superpowers/specs/2026-07-31-checkout-onboarding-design.md`

---

## File map

| File | Responsibility |
|------|----------------|
| `packages/db/src/schema/tenancy.ts` + migration | `onboarding_completed_at` |
| `apps/web/lib/plans.ts` | `PLAN_SOURCE_LIMITS`, `PLAN_MAX_PAGES`, getters |
| `apps/worker/src/jobs/crawl.ts` | Use `maxPages` from job data |
| `apps/web/lib/queues.ts` / sources actions | Pass `maxPages`, enforce source caps |
| `apps/web/lib/actions/register.ts` | Redirect → `/onboarding` |
| `apps/web/app/[locale]/(app)/onboarding/*` | Wizard UI + poll |
| `apps/web/app/api/billing/sync/route.ts` | Explicit `no_payment_required` |
| `apps/web/app/[locale]/(app)/layout.tsx` | Soft gate unfinished onboarding |

---

### Task 1: Plan crawl limits + tests

**Files:**
- Modify: `apps/web/lib/plans.ts`
- Create: `apps/web/lib/plans.test.ts`

- [x] Add `PLAN_MAX_URL_SOURCES`, `PLAN_MAX_PAGES_PER_CRAWL` (+ getters)
- [x] Unit tests for free/starter/growth caps

### Task 2: DB onboarding flag

**Files:**
- Modify: `packages/db/src/schema/tenancy.ts`
- Create: `packages/db/drizzle/0008_onboarding.sql` + journal

- [ ] Add `onboardingCompletedAt` nullable timestamptz
- [ ] Migrate local DB

### Task 3: Enforce caps at enqueue + worker

**Files:**
- Modify: sources add action / API
- Modify: `apps/worker/src/jobs/crawl.ts`
- Modify: crawl job payload type

- [ ] Reject over source limit with clear error
- [ ] Pass `maxPages` into crawl job; worker respects it
- [ ] Tests or smoke for cap message

### Task 4: Billing sync $0 promo

**Files:**
- Modify: `apps/web/app/api/billing/sync/route.ts`
- Test: sync accepts `complete` + `no_payment_required`

### Task 5: Register → onboarding redirect

**Files:**
- Modify: `apps/web/lib/actions/register.ts`

- [ ] `redirectTo: /{locale}/onboarding`

### Task 6: Onboarding wizard UI

**Files:**
- Create: `apps/web/app/[locale]/(app)/onboarding/page.tsx`
- Create: client components for checkout CTA, URL form, status poll, snippet, complete action
- Modify: app layout optional banner/redirect if `!onboardingCompletedAt && path !== onboarding`

- [ ] Step: checkout (Starter CTA + Continue on Free)
- [ ] Step: add URL → enqueue
- [ ] Step: poll status until ready/error
- [ ] Step: install snippet + mark complete → dashboard
- [ ] i18n EN keys (`Onboarding.*`)

### Task 7: Manual / e2e smoke

- [ ] Document Stripe test coupon steps in spec
- [ ] Optional Playwright: register lands on onboarding (mock Stripe)

---

## Stripe test coupon (manual)

1. Stripe Dashboard → Test mode → Products → Coupons → 100% off, forever (or once)
2. Promotion code e.g. `GROUNDFAQTEST`
3. Checkout → “Add promotion code” → complete → verify `plan=starter`
