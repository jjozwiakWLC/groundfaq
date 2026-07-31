# Chat ops & polish (items 2–4)

**Status:** Implemented  
**Date:** 2026-07-30

## Scope

### 2 — UX that hooks
- Locale-aware hero starter (EN/PL) + idle suggested-question chips from demo agent config.
- `/demo`: single chat flow (inline hero), remove dual floating widget OR keep one path.
- Citations: default max **2**; prefer top score / drop weak second when gap is large.

### 3 — Product
- Team invite MVP: `tenant_invites` + dashboard Team page + email accept link.
- Gap/unknown owner email via existing Resend (`sendGapNotification`), debounced per intent.
- Soft-limit UX: hero + widget lock input on `usage_limit_exceeded` with clear copy (upgrade for owner is dashboard; visitor gets friendly wall).

### 4 — Later / nice-to-have (in this pass)
- Slack webhook on gap create (`SLACK_GAPS_WEBHOOK_URL` or tenant column; non-blocking).
- Wire `agent.languages` into chat `defaultLocale` + widget string locale.
- Playwright smoke: hero chat + demo page load.

## Non-goals
- Full Slack app / OAuth.
- Multi-tenant switcher UI beyond invites.
- GA4/Stripe prod deploy (item 1).
