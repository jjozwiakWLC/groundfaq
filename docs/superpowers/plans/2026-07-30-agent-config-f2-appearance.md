# Agent Appearance Config (F2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Let tenants brand the embeddable widget (display name, logo, color, position, subtitle) from Settings with a live preview.

**Architecture:** Add appearance columns on `agents`. Expose public `GET /api/v1/widget-config?widgetKey=` (no secrets). Widget fetches config on boot and applies CSS/layout. Settings form gains an Appearance section + client preview.

**Tech Stack:** Drizzle, Next.js route handlers, `packages/widget`, existing Settings form.

**Depends on:** F1 (`citationMode` already on agents). **Spec:** `docs/superpowers/specs/2026-07-30-citations-and-agent-config-design.md` §5.1, §6.

---

## File map

| File | Role |
| --- | --- |
| `packages/db/src/schema/tenancy.ts` | `displayName`, `logoUrl`, `widgetPosition`, `headerSubtitle` |
| `apps/web/app/api/v1/widget-config/route.ts` | Public config JSON |
| `packages/widget/src/widget.ts` | Fetch config; apply brand/position/header |
| `apps/web/app/[locale]/(app)/dashboard/settings/*` | Appearance fields + preview |
| `apps/web/components/dashboard/WidgetPreview.tsx` | Live preview mock |

---

### Task 1: Schema columns

- [ ] Add to `agents`:
  - `displayName: text("display_name")` nullable
  - `logoUrl: text("logo_url")` nullable
  - `widgetPosition: text("widget_position").notNull().default("bottom-right")` — `bottom-right` \| `bottom-left`
  - `headerSubtitle: text("header_subtitle")` nullable
- [ ] `pnpm db:generate && pnpm db:migrate`
- [ ] Commit: `feat: add agent appearance columns`

### Task 2: Public widget-config API

- [ ] Create `apps/web/app/api/v1/widget-config/route.ts`:
  - Query `widgetKey`
  - Return `{ displayName, brandColor, logoUrl, widgetPosition, headerSubtitle, citationMode, suggestedQuestions, smallTalkEnabled, welcomeMessage?, leadFormEnabled?, languages? }` — include F3/F4 fields when present so widget needs one round-trip later
  - 404 if unknown key
  - CORS via existing `withCors`
- [ ] Unit/manual: `curl 'http://localhost:3332/api/v1/widget-config?widgetKey=wk_demo_groundfaq'`
- [ ] Commit: `feat: add public widget-config endpoint`

### Task 3: Widget consumes config

- [ ] On init, `fetch(`${apiBase}/api/v1/widget-config?widgetKey=...`)`
- [ ] Set `--gf-accent` from `brandColor`
- [ ] Header title = `displayName || strings.title`
- [ ] Optional logo `<img>` or initials avatar
- [ ] Subtitle under title if `headerSubtitle`
- [ ] Position: `bottom-right` (default CSS) vs `bottom-left` (left: 20px; right: auto; panel left: 0)
- [ ] `pnpm build:widget`
- [ ] Commit: `feat: apply remote appearance config in embed widget`

### Task 4: Settings Appearance UI + preview

- [ ] Extend `updateAgentSettings` zod + form fields for displayName, logoUrl, widgetPosition, headerSubtitle
- [ ] i18n EN/PL labels
- [ ] `WidgetPreview` client component mirrors launcher/panel with live state from form inputs
- [ ] Commit: `feat: agent settings appearance section with live preview`

### Task 5: Verify

- [ ] Change color + name in Settings → reload page with embed → widget matches
- [ ] Position bottom-left works
---

## Spec coverage

Appearance fields, widget-config API, widget apply, settings + preview — all covered. No Stripe/CSS paste.
