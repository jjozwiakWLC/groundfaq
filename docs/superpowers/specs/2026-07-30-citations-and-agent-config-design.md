# Citations UX + Agent Configurator — Design Spec

**Date:** 2026-07-30  
**Status:** F1–F4 implemented (2026-07-30)  
**Related:** Product spine in `2026-07-27-groundfaq-design.md`; agent settings include appearance, behavior, and content.

## 1. Decisions locked in

| Topic | Decision |
| --- | --- |
| Citation purpose | Proof for **positive factual claims** only — not decoration on every turn |
| Citation UI | **Both:** inline markers `[1]` in answer text **and** collapsed **Źródła (n)** list under the message |
| Refusal / unknown / small talk | **No citations**, no lead-form noise from leftover retrieval chunks |
| Status honesty | If the model refuses / says “not in sources”, do **not** show `confirmed` |
| Dedup | Unique by **URL** (fallback: `sourceId` + title); cap **3** citations shown |
| Settings | Citation display mode configurable per agent |
| Configurator scope | Post-subscribe dashboard covers **appearance**, **behavior**, and **content** (phased) |
| Out of scope (this initiative) | Billing/Stripe UI, multi-agent workspaces, custom CSS paste, third-party theme marketplace |

## 2. Problem

Today `generateAnswer` attaches citations for **all chunks fed to the LLM** whenever retrieval clears the sufficiency gate. That causes:

1. Long duplicate link lists (same page title, different locators/URLs).
2. “POTWIERDZONE” + citation dump even when the answer is “nie ma tego w źródłach”.
3. Trust erosion: proof looks fake when the text denies evidence.

## 3. Citation policy (engine)

### When citations are allowed

| Turn type | Citations | Status |
| --- | --- | --- |
| Factual answer grounded in sources | Yes (≤3 after dedup) | `confirmed` or `partial` per sufficiency |
| Model refuses / “not in sources” / empty useful claim | No | Prefer `unknown` (lead form) or `partial` without links if soft hedge — **never `confirmed` with zero usable claims** |
| Retrieval `unknown` (gate) | No | `unknown` + lead form |
| Small talk | No | `status: null` (existing) |

### Detection of refusal answers

Server-side heuristic after LLM completion (language-agnostic + PL/EN phrases), e.g. patterns for “no information in the sources / nie ma informacji w źródłach / I don't have…”. If matched → strip citations, set `unknown` (or dedicated reason `refusal_in_sources`), enable lead form like other unknowns.

Optional later: ask the model for a structured `{ answer, citesSourceIds[] }` — **not** required for F1; heuristic + empty cite list is enough.

### Dedup + cap

1. Build candidate citations from used chunks (as today).
2. Deduplicate by normalized URL (strip hash/trailing slash); if no URL, by `sourceId` + normalized title.
3. Keep top **3** by retrieval score order.
4. Renumber for inline markers `[1]…[3]`.

### Inline markers

F1 approach (pragmatic):

- Append markers to the answer **only if** citation mode is `inline_collapsed` **and** citations.length > 0.
- Simple placement: end of answer as ` [1][2]` **or** map Source N mentions if the model already referenced them — prefer **trailing cluster** in F1 to avoid brittle sentence splitting; F1.1 can improve to per-sentence if needed.

F1 acceptance: markers exist and list aligns; perfect sentence-level binding is nice-to-have.

## 4. Citation UI (widget + hero demo)

### Modes (`agents.citationMode`)

| Value | Behavior |
| --- | --- |
| `off` | No markers, no sources block |
| `collapsed` | No inline markers; collapsed **Źródła (n)** only when citations exist |
| `inline_collapsed` (**default for new agents / demo**) | Inline `[n]` + collapsed list |

### Collapsed list

- Default: closed. Label: locale-aware “Sources (n)” / “Źródła (n)”.
- Expand: title (trimmed) + link (new tab). No raw excerpt dump in F1.
- Hide entire control when `citations.length === 0` or mode `off`.

### Hero demo + embeddable widget

Same components / shared renderer rules so marketing demo matches product widget.

## 5. Agent configurator (dashboard)

Single **Settings** (or “Widget”) area with three sections. Existing fields stay; new ones add in phases.

### 5.1 Appearance (F2)

| Setting | Notes |
| --- | --- |
| Bot / display name | Shown in widget header |
| Brand color | Already exists |
| Logo URL / upload | Optional; fallback to initials |
| Widget position | e.g. `bottom-right` \| `bottom-left` |
| Header subtitle | Optional short line |

Live preview panel on the settings page (static mock or iframe with `widgetKey`).

### 5.2 Behavior (F1 partial → F3/F4)

| Setting | Notes |
| --- | --- |
| Strict mode | Exists |
| Small talk | Exists |
| **Citation mode** | `off` \| `collapsed` \| `inline_collapsed` — **F1** |
| Lead form on unknown | Default on; toggle in F4 |
| Languages | Array exists; expose in UI later (F4) |

### 5.3 Content (F3)

| Setting | Notes |
| --- | --- |
| Welcome / starter message | Optional override of first assistant line |
| Suggested questions | Exists (post–small-talk chips); also show as idle hints |
| Sources | Existing Sources page (link from Content section) |

## 6. Data model deltas

On `agents` (Postgres / Drizzle):

```text
citation_mode text not null default 'inline_collapsed'
  -- off | collapsed | inline_collapsed

display_name text null          -- F2; fallback agent.name
logo_url text null              -- F2
widget_position text not null default 'bottom-right'  -- F2
header_subtitle text null       -- F2
welcome_message text null       -- F3
lead_form_enabled boolean not null default true       -- F4
```

API `/api/v1/chat` already returns `citations`; add nothing breaking. Widget reads public agent config via existing or thin `/api/v1/widget-config?widgetKey=` (F2) for appearance — if missing today, add in F2.

## 7. Phased delivery

| Phase | Deliverable | Done when |
| --- | --- | --- |
| **F1** | Policy (refusal → no cites / not confirmed) + dedup/cap 3 + UI collapsed (+ trailing `[n]` for `inline_collapsed`) + Settings citation mode | Demo no longer dumps 7 duplicate links on “kim jest X”; refusal has no sources block; unit tests cover policy |
| **F2** | Appearance fields + settings UI + live preview + widget consumes display name/color/logo/position | Tenant can rebrand widget without code |
| **F3** | Welcome message + suggested questions polish in Content section; idle chips in widget | Tenant controls first impression copy |
| **F4** | Lead form toggle, languages UI, copy/i18n polish for unknown text in visitor language | Behavior section complete |

**Order:** F1 → F2 → F3 → F4. Do not start F2 until F1 is verified in demo.

## 8. Testing (F1 focus)

- Unit: refusal heuristic strips citations; dedup by URL; cap 3; citation mode `off` returns empty list to client even if chunks used internally (or omit from response).
- Unit: `generateAnswer` unknown / small talk unchanged (no citations).
- Manual: ask “kim jest Jakub Jóźwiak” on Lemoon demo → no link dump; ask factual Lemoon question → ≤3 sources, collapsed, markers if mode inline.

## 9. Risks

| Risk | Mitigation |
| --- | --- |
| Heuristic misses some refusals | Log samples; iterate phrases; later structured output |
| Trailing `[1][2]` feels bolted-on | Accept for F1; improve binding in F1.1 if needed |
| Widget + hero diverge | Share one citation renderer module |

## 10. Non-goals

- Showing excerpts inline in F1.
- Per-character source highlighting.
- Letting visitors toggle citation mode (owner-only setting).
