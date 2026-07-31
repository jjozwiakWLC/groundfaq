# Value-Loop Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship gaps UI, conversation transcripts, usage meter, and lead email notify so the Free-tier value loop is visible in the dashboard.

**Architecture:** Server Components + server actions against existing Drizzle tables; thin email adapter (Resend or console); widget soft-wall for usage 429.

**Tech Stack:** Next.js App Router, next-intl, Drizzle, Auth.js, existing widget package.

**Spec:** `docs/superpowers/specs/2026-07-30-value-loop-dashboard-design.md`

---

### Task 1: i18n + nav

**Files:**
- Modify: `apps/web/messages/en.json`, `apps/web/messages/pl.json`
- Modify: `apps/web/app/[locale]/(app)/dashboard/dashboard-nav.tsx`

- [ ] Add `nav.gaps`, `gaps.*`, `conversations` detail strings, `usage.*`
- [ ] Insert Gaps link in nav (active match for nested conversation routes too)

### Task 2: Gaps dashboard

**Files:**
- Create: `apps/web/lib/actions/resolve-gap.ts`
- Create: `apps/web/app/[locale]/(app)/dashboard/gaps/page.tsx`
- Create: `apps/web/app/[locale]/(app)/dashboard/gaps/resolve-gap-button.tsx`
- Test: `apps/web/lib/actions/resolve-gap.test.ts` (tenant scoping mock or pure helper)

- [ ] Server action: set `resolvedAt` where gap id + tenantId match
- [ ] Page: tabs open/resolved via `?tab=`, list gaps, resolve + sources CTA

### Task 3: Conversation detail

**Files:**
- Modify: `apps/web/app/[locale]/(app)/dashboard/conversations/page.tsx`
- Create: `apps/web/app/[locale]/(app)/dashboard/conversations/[id]/page.tsx`

- [ ] List: link rows; show latest user message preview
- [ ] Detail: tenant-scoped transcript + citations + back link

### Task 4: Usage meter

**Files:**
- Create: `apps/web/lib/usage-display.ts` (+ test)
- Modify: `apps/web/app/[locale]/(app)/dashboard/page.tsx`
- Modify: `packages/widget/src/widget.ts`
- Rebuild: `apps/web/public/widget.js`

- [ ] Pure helpers: `usagePercent`, `usageLevel` (ok|warn|limit)
- [ ] Overview card + banner
- [ ] Widget handles `usage_limit_exceeded`

### Task 5: Lead email notify

**Files:**
- Create: `apps/web/lib/email/send.ts` (+ test)
- Modify: `apps/web/app/api/v1/leads/route.ts`
- Modify: `.env.example` (document `RESEND_API_KEY`, `RESEND_FROM`)

- [ ] `notifyLeadCreated` after insert; never throw to client
- [ ] Resolve owner email via memberships + users

### Task 6: Verify

- [ ] Manual / curl: gaps page 200 when logged in patterns; unit tests green
- [ ] `pnpm --filter @groundfaq/web test` (or package test command) for new tests
