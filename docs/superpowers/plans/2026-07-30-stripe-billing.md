# Stripe Billing Implementation Plan

> **For agentic workers:** Implement against `docs/superpowers/specs/2026-07-30-stripe-billing-design.md`.

**Goal:** Paid Starter/Growth via Stripe Checkout + portal; enforce plan message limits.

**Done:**
- [x] Tenant plan + Stripe columns + migration `0005`
- [x] `lib/plans.ts`, plan-aware `usage.ts`
- [x] `/api/billing/checkout`, `/api/billing/portal`, `/api/stripe/webhook`
- [x] Dashboard plan card + upgrade CTAs
- [x] i18n EN/PL + `.env.example`

**Manual:**
- [ ] Paste `STRIPE_SECRET_KEY` into GroundFAQ `.env` / `apps/web/.env.local` (Vercel MEI secrets not readable by agent)
- [ ] Create Stripe webhook → `POST /api/stripe/webhook` (or `stripe listen --forward-to localhost:3332/api/stripe/webhook`) and set `STRIPE_WEBHOOK_SECRET`
- [ ] Optional: create Price IDs and set `STRIPE_PRICE_ID_STARTER` / `STRIPE_PRICE_ID_GROWTH`
