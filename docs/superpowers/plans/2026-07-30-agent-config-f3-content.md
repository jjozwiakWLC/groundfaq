# Agent Content Config (F3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Tenants control welcome/starter message and idle suggested-question chips from Settings Content section; widget shows them before the first user message.

**Architecture:** Add `welcome_message` on `agents`. Reuse `suggestedQuestions`. Widget-config (F2) already returns both. On panel open with empty transcript, show welcome assistant bubble (no status badge) + chip row. Hero demo can keep its STARTER or optionally fetch config for demo key.

**Depends on:** F1 + F2 widget-config. **Spec:** §5.3.

---

## File map

| File | Role |
| --- | --- |
| `packages/db/src/schema/tenancy.ts` | `welcomeMessage` |
| `apps/web/lib/actions/agent-settings.ts` | Save welcome message |
| `apps/web/app/.../settings/*` | Content section UI |
| `packages/widget/src/widget.ts` | Idle welcome + chips |
| `apps/web/app/api/v1/widget-config/route.ts` | Include `welcomeMessage` |

---

### Task 1: Schema + settings

- [ ] `welcomeMessage: text("welcome_message")` nullable
- [ ] Migrate
- [ ] Form textarea `welcomeMessage`; keep suggested questions in Content section (move small-talk questions UI under Content heading if not already)
- [ ] Link to Sources page: `/${locale}/dashboard/sources`
- [ ] i18n: `welcomeMessage`, `welcomeMessageHint`, `contentSection`, `sourcesLink`
- [ ] Commit: `feat: agent welcome_message and Content settings section`

### Task 2: Widget idle experience

- [ ] After config load, if `welcomeMessage` trim non-empty and `messages.length === 0`, push assistant message `{ content: welcomeMessage }` without status
- [ ] If `suggestedQuestions.length > 0`, render chip row above input (same as hero); click sends message
- [ ] Chips hide after first user send (or remain — **F3 decision: hide after first user message**)
- [ ] `pnpm build:widget`
- [ ] Commit: `feat: show welcome message and idle question chips in widget`

### Task 3: Demo seed defaults

- [ ] Seed/update demo agent with PL welcome e.g. `Cześć! Jestem asystentem FAQ — zapytaj o ofertę, projekty lub kontakt.` and existing suggested questions
- [ ] Verify on `/pl` demo embed or dashboard install snippet

### Task 4: Verify

- [ ] Empty widget open → welcome + chips
- [ ] Click chip → normal RAG turn
- [ ] Clear welcome in settings → no auto bubble
---

## Spec coverage

Welcome, suggested questions as idle hints, sources link — covered. Sentence-level citation binding remains F1.1 / out of scope.
