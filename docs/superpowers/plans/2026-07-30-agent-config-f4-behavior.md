# Agent Behavior Polish (F4) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Finish Behavior section — lead form toggle, languages multi-select in Settings, and unknown/refusal copy in the visitor’s language.

**Architecture:** `lead_form_enabled` on agents; chat route skips leadForm when false. Localize `UNKNOWN_ANSWER_TEXT` via message-locale detect (reuse small-talk locale helper or shared `detectMessageLocale`). Expose `languages` in settings (checkbox en/pl for v1). Widget-config returns `leadFormEnabled` + `languages`; widget respects lead flag.

**Depends on:** F1–F3. **Spec:** §5.2 F4 rows, §7 F4.

---

## File map

| File | Role |
| --- | --- |
| `packages/db/.../tenancy.ts` | `leadFormEnabled` boolean default true |
| `apps/web/lib/rag/answer.ts` | Localized unknown text; honor `leadFormEnabled` |
| `apps/web/lib/rag/locale.ts` | Shared `detectMessageLocale` (extract from small-talk) |
| `apps/web/app/api/v1/chat/route.ts` | Pass flags; force `leadForm: false` when disabled |
| `apps/web/.../settings/*` | Lead toggle + languages |
| `packages/widget/src/widget.ts` | Skip lead UI if config says disabled |

---

### Task 1: lead_form_enabled

- [ ] Column + migrate
- [ ] Settings checkbox
- [ ] `generateAnswer` input `leadFormEnabled?: boolean` (default true) — when unknown/refusal, `leadForm: leadFormEnabled`
- [ ] Chat route passes agent flag
- [ ] Widget: if `!leadFormEnabled`, never show lead form
- [ ] Commit: `feat: toggle lead capture on unknown answers`

### Task 2: Localized unknown / refusal fallback

- [ ] Extract `detectMessageLocale` to `apps/web/lib/rag/locale.ts`; small-talk imports it
- [ ] `UNKNOWN_ANSWER_TEXT_BY_LOCALE = { en: "...", pl: "..." }`
- [ ] On retrieval-unknown path, pick text by `detectMessageLocale(message)`
- [ ] On refusal path: keep model `trimmed` if non-empty (already language-matched); if empty, use localized unknown
- [ ] Tests for PL unknown string when message is Polish
- [ ] Commit: `feat: localize unknown answer copy by visitor language`

### Task 3: Languages UI

- [ ] Settings: multi-checkbox `languages` (`en`, `pl`) — at least one required
- [ ] Persist `agents.languages` array
- [ ] widget-config returns languages (informational for F4; widget may pick string pack: if visitor `navigator.language` starts with `pl` and `pl` in list → PL strings)
- [ ] Commit: `feat: edit agent languages in settings`

### Task 4: Final verification (all phases)

- [ ] F1: refusal no links; ≤3 collapsed sources on facts
- [ ] F2: rename + recolor widget via settings
- [ ] F3: welcome + chips
- [ ] F4: disable lead form → unknown has no form; PL question → PL unknown text
- [ ] Unit suites green
---

## Spec coverage

Lead toggle, languages UI, visitor-language unknown copy — covered. Structured LLM cite IDs still optional/later.
