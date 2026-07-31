# Value-Loop Dashboard (Gaps / Transcript / Usage / Lead Notify) — Design Spec

**Date:** 2026-07-30  
**Status:** Approved  
**Goal:** Close the product value loop so marketers see unknowns → leads → gaps → sources, with honest freemium usage and email ping on new leads.

## 1. Scope

| Deliverable | Summary |
| --- | --- |
| **A. Gaps dashboard** | `/dashboard/gaps` — open/resolved knowledge gaps; resolve action; link to sources |
| **B. Conversation detail** | `/dashboard/conversations/[id]` — full transcript with statuses + citations; list rows clickable |
| **C. Usage meter** | Overview meter `X / 50`; warn ≥80%; widget soft-wall copy on `usage_limit_exceeded` |
| **D. Lead notify** | After lead insert → email owner (Resend if `RESEND_API_KEY`, else console) |

**Out of scope:** Stripe, analytics, auth password-reset, crawl hardening, Slack webhooks.

## 2. Data (existing)

No schema migrations required.

- `knowledge_gaps` — `intentKey`, `count`, `sampleQuestions`, `resolvedAt`
- `conversations` / `messages` — `status`, `citations` jsonb already persisted
- `usage_events` + `countMonthlyMessages` / `FREE_MONTHLY_MESSAGE_LIMIT = 50`
- `leads` + memberships → owner `users.email`

## 3. A — Gaps

- Nav item **Gaps / Luki** between Conversations and Leads.
- Default tab: open (`resolvedAt IS NULL`), sorted by `count` DESC then `updatedAt` DESC.
- Resolved tab: `resolvedAt IS NOT NULL`.
- Row shows: primary sample / intentKey, count badge, samples (up to 5), timestamps.
- **Mark resolved** — server action sets `resolvedAt = now()`, `updatedAt = now()`, tenant-scoped.
- **Add source** — link to `/dashboard/sources`.
- Empty states for both tabs.

Re-open behavior: existing `recordKnowledgeGap` already clears `resolvedAt` on new hits — keep as-is.

## 4. B — Conversation detail

- List page: each row links to `/dashboard/conversations/[id]`.
- Preview: latest user message snippet (fallback to truncated id).
- Detail: load conversation only if `tenantId` + `agentId` match dashboard context; else redirect list.
- Render messages chronological: role, content, `StatusBadge` for assistant, citations list (url/title when present).
- Back link to list.

## 5. C — Usage meter

- Overview card: `used / FREE_MONTHLY_MESSAGE_LIMIT`, progress bar, month label (UTC calendar month).
- Banner: warning style at ≥80% and <100%; blocked style at ≥100%.
- Widget (`packages/widget`): on chat 429 with `usage_limit_exceeded`, show localized friendly message (not raw JSON). Rebuild `public/widget.js`.

## 6. D — Lead email

- New helper `apps/web/lib/email/send.ts`:
  - `sendLeadNotification({ to, lead, appUrl, locale? })`
  - If `RESEND_API_KEY` → Resend API (`from` = `RESEND_FROM` or `GroundFAQ <noreply@groundfaq.app>`).
  - Else `console.info` with payload (dev-safe).
- Call **after** successful lead insert; failures must not fail the API response (log and continue).
- Recipient: first membership user email for tenant (owner).
- Body: summary, email, phone, note, deep link `${APP_URL}/{locale}/dashboard/leads` (default `pl` if unknown).

## 7. i18n

Add `Dashboard.nav.gaps`, `Dashboard.gaps.*`, `Dashboard.conversations.detail*`, `Dashboard.usage.*` in `en.json` + `pl.json`.

## 8. Tests

- Unit: resolve-gap action scoping / intent helpers if extracted.
- Unit: email helper chooses Resend vs console (mock fetch).
- Optional: usage percent helper pure function.

## 9. Acceptance

1. Open gap appears after unknown answer; resolve hides from Open, shows in Resolved.  
2. Conversation list → detail shows user + assistant + citations.  
3. Overview shows live monthly count; banner at high usage.  
4. Creating a lead logs or sends email without breaking `POST /api/v1/leads`.
