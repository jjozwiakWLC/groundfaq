# Attractiveness — Onboarding Aha (Try after crawl)

**Date:** 2026-07-31  
**Status:** Implemented (slice 1)  
**Goal:** Time-to-value — visitor feels “this answers from *my* site” before install.

## Scope (this slice)

1. After crawl `ready`, onboarding shows **Try it** (live chat on the tenant `widgetKey`) with 3 starter chips.
2. Then **Install** snippet + go to dashboard (unchanged).
3. Starter chips: agent `suggestedQuestions` if set; else top indexed page titles as prompts; else locale fallbacks.

## Follow-up slices (2026-07-31 continued)

- [x] Home ProofPanel: “citations in action” mock + status cards
- [x] Weekly gaps digest: sales-style HTML + sharper subject
- [x] Gaps dashboard: sales framing + empty state CTA
- [x] `.env.example` ads-ready checklist (GTM / Stripe webhook / cron /security)
- [ ] Optional: reseed CMS home proof copy (`pnpm` seed-cms) for updated headings
- [ ] Prod: fill GA/GTM + Stripe webhook secret on Vercel

## Flow

`Plan → Site → Index → Try → Install`

## Acceptance

- [ ] Ready source advances to Try (not straight to Install).
- [ ] Chat calls `/api/v1/chat` with the real widget key; citations can appear.
- [ ] At least one chip is clickable before typing.
- [ ] User can continue to Install and finish onboarding.
