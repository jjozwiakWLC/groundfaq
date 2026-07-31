# Citations Policy + UI (F1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stop dumping irrelevant/duplicate citation links; only show up to 3 deduped sources on factual answers, with collapsed UI (+ optional trailing `[n]`), and let tenants pick citation mode in Settings.

**Architecture:** Extend `@groundfaq/answer-engine` with URL-aware dedupe/cap + refusal detection helpers. Wire them in `apps/web/lib/rag/answer.ts` with a new `citationMode` input. Persist `agents.citation_mode`. Update hero chat + embeddable widget to render a collapsed sources control instead of always-open lists. F2–F4 (appearance/content) are **out of this plan**.

**Tech Stack:** TypeScript, Vitest, Drizzle + Postgres, Next.js (`apps/web`), vanilla widget (`packages/widget`).

**Spec:** `docs/superpowers/specs/2026-07-30-citations-and-agent-config-design.md` (F1 section).

---

## File map

| File | Responsibility |
| --- | --- |
| `packages/answer-engine/src/citation-mode.ts` | `CitationMode` type + `isCitationMode` |
| `packages/answer-engine/src/refusal.ts` | Detect “not in sources” refusals (PL/EN) |
| `packages/answer-engine/src/citations.ts` | Extend `buildCitations` with URL dedupe + `max` |
| `packages/answer-engine/src/index.ts` | Re-export new modules |
| `apps/web/lib/rag/answer.ts` | Apply refusal → unknown; dedupe/cap; markers; respect mode |
| `packages/db/src/schema/tenancy.ts` | `citationMode` column |
| `packages/db/drizzle/0004_*.sql` | Migration (via `pnpm db:generate`) |
| `apps/web/app/api/v1/chat/route.ts` | Pass `agent.citationMode` into `generateAnswer` |
| `apps/web/lib/actions/agent-settings.ts` | Save citation mode |
| `apps/web/app/[locale]/(app)/dashboard/settings/*` | Settings select |
| `apps/web/messages/en.json` + `pl.json` | Labels |
| `apps/web/components/chat/SourcesDisclosure.tsx` | Collapsed sources UI (shared) |
| `apps/web/components/marketing/HeroChatPreview.tsx` | Use SourcesDisclosure; strip trailing markers from display if rendered separately optional |
| `packages/widget/src/widget.ts` | Collapsed sources `<details>` |

---

### Task 1: CitationMode type

**Files:**
- Create: `packages/answer-engine/src/citation-mode.ts`
- Create: `packages/answer-engine/src/citation-mode.test.ts`
- Modify: `packages/answer-engine/src/index.ts`

- [ ] **Step 1: Write the failing test**

```ts
// packages/answer-engine/src/citation-mode.test.ts
import { describe, expect, it } from "vitest";
import { CITATION_MODES, isCitationMode } from "./citation-mode";

describe("citation-mode", () => {
  it("exposes the three modes", () => {
    expect(CITATION_MODES).toEqual(["off", "collapsed", "inline_collapsed"]);
  });

  it("accepts valid modes", () => {
    for (const mode of CITATION_MODES) {
      expect(isCitationMode(mode)).toBe(true);
    }
  });

  it("rejects invalid modes", () => {
    expect(isCitationMode("always")).toBe(false);
    expect(isCitationMode("")).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @groundfaq/answer-engine exec vitest run src/citation-mode.test.ts`  
Expected: FAIL (module not found)

- [ ] **Step 3: Implement**

```ts
// packages/answer-engine/src/citation-mode.ts
export type CitationMode = "off" | "collapsed" | "inline_collapsed";

export const CITATION_MODES: readonly CitationMode[] = [
  "off",
  "collapsed",
  "inline_collapsed",
];

export function isCitationMode(value: string): value is CitationMode {
  return (CITATION_MODES as readonly string[]).includes(value);
}
```

Add to `packages/answer-engine/src/index.ts`:

```ts
export * from "./citation-mode";
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @groundfaq/answer-engine exec vitest run src/citation-mode.test.ts`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/answer-engine/src/citation-mode.ts packages/answer-engine/src/citation-mode.test.ts packages/answer-engine/src/index.ts
git commit -m "$(cat <<'EOF'
feat: add CitationMode type for agent citation display

EOF
)"
```

---

### Task 2: Refusal detector

**Files:**
- Create: `packages/answer-engine/src/refusal.ts`
- Create: `packages/answer-engine/src/refusal.test.ts`
- Modify: `packages/answer-engine/src/index.ts`

- [ ] **Step 1: Write the failing test**

```ts
// packages/answer-engine/src/refusal.test.ts
import { describe, expect, it } from "vitest";
import { isSourceRefusalAnswer } from "./refusal";

describe("isSourceRefusalAnswer", () => {
  it.each([
    "Nie ma informacji na temat Jakuba Jóźwiaka w dostarczonych źródłach.",
    "I don't have enough information in the provided sources about that.",
    "There is no information about this in the sources.",
    "The sources do not mention this person.",
  ])("detects refusal: %s", (text) => {
    expect(isSourceRefusalAnswer(text)).toBe(true);
  });

  it.each([
    "Lemoon Web builds WordPress sites and online stores in Olsztyn.",
    "Wysyłka trwa zwykle 2 dni robocze.",
  ])("allows factual answers: %s", (text) => {
    expect(isSourceRefusalAnswer(text)).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @groundfaq/answer-engine exec vitest run src/refusal.test.ts`  
Expected: FAIL

- [ ] **Step 3: Implement**

```ts
// packages/answer-engine/src/refusal.ts
const REFUSAL_RE =
  /(?:nie\s+ma\s+(?:(?:żadnych\s+)?informacji|danych)|brak\s+informacji|nie\s+znajduj[ęe]\s+(?:tego|informacji)|not\s+(?:mentioned|found|present)\s+in\s+(?:the\s+)?sources|no\s+information\s+(?:about|on|in)|don['’]t\s+have\s+enough\s+(?:verified\s+)?information|sources?\s+do\s+not\s+(?:mention|contain|include)|cannot\s+find\s+(?:this|that|any)\s+in\s+(?:the\s+)?sources)/iu;

export function isSourceRefusalAnswer(answer: string): boolean {
  const trimmed = answer.trim();
  if (!trimmed) return true;
  return REFUSAL_RE.test(trimmed);
}
```

Export from `index.ts`: `export * from "./refusal";`

- [ ] **Step 4: Run tests**

Run: `pnpm --filter @groundfaq/answer-engine exec vitest run src/refusal.test.ts`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add packages/answer-engine/src/refusal.ts packages/answer-engine/src/refusal.test.ts packages/answer-engine/src/index.ts
git commit -m "$(cat <<'EOF'
feat: detect source-refusal answers for citation stripping

EOF
)"
```

---

### Task 3: Dedupe citations by URL + max cap

**Files:**
- Modify: `packages/answer-engine/src/citations.ts`
- Modify: `packages/answer-engine/src/citations.test.ts`

- [ ] **Step 1: Extend tests**

Add to `citations.test.ts`:

```ts
it("de-dupes by normalized URL keeping first, then caps at max", () => {
  const citations = buildCitations(
    [
      {
        sourceId: "s1",
        title: "A",
        locator: "o:1",
        url: "https://lemoon-web.pl/portfolio/a/",
        excerpt: "1",
      },
      {
        sourceId: "s1",
        title: "A again",
        locator: "o:2",
        url: "https://lemoon-web.pl/portfolio/a",
        excerpt: "2",
      },
      {
        sourceId: "s1",
        title: "B",
        locator: "o:3",
        url: "https://lemoon-web.pl/portfolio/b",
        excerpt: "3",
      },
      {
        sourceId: "s1",
        title: "C",
        locator: "o:4",
        url: "https://lemoon-web.pl/portfolio/c",
        excerpt: "4",
      },
      {
        sourceId: "s1",
        title: "D",
        locator: "o:5",
        url: "https://lemoon-web.pl/portfolio/d",
        excerpt: "5",
      },
    ],
    { max: 3 }
  );
  expect(citations).toHaveLength(3);
  expect(citations.map((c) => c.url)).toEqual([
    "https://lemoon-web.pl/portfolio/a/",
    "https://lemoon-web.pl/portfolio/b",
    "https://lemoon-web.pl/portfolio/c",
  ]);
});
```

Keep existing `sourceId::locator` dedupe tests passing when `max` is omitted (default unlimited or high — use default `max = Infinity` behavior via optional options; when options omitted, preserve current locator dedupe then no cap, OR apply URL dedupe always + default max 3).

**Locked decision for F1:** always URL-dedupe when URL present; always default `max: 3` for `buildCitations` when used from answer path. For package API:

```ts
export type BuildCitationsOptions = { max?: number };

export function buildCitations(
  chunks: CitationSourceChunk[],
  options: BuildCitationsOptions = {}
): Citation[]
```

Default `max = 100` to avoid breaking old tests that expect 2–3 items; answer.ts passes `{ max: 3 }`. Update the new test to pass `{ max: 3 }`. Update existing locator-dedupe test: two same URL different locators → **one** citation if URL dedupe is primary.

Change existing "de-dupes by sourceId + locator" test expectations: if two chunks share sourceId+locator they still collapse; if same URL different locator → one entry (URL wins). Rewrite that test:

```ts
it("de-dupes by URL when present, else sourceId+locator", () => {
  const citations = buildCitations([
    { sourceId: "src-1", title: "Doc A", locator: "p.1", url: "https://ex.com/a", excerpt: "first" },
    { sourceId: "src-1", title: "Doc A (stale)", locator: "p.2", url: "https://ex.com/a", excerpt: "second" },
    { sourceId: "src-1", title: "Doc A", locator: "p.3", url: "https://ex.com/b", excerpt: "third" },
    { sourceId: "src-2", title: "Doc B", locator: "p.1", excerpt: "fourth" },
  ]);
  expect(citations).toHaveLength(3);
  expect(citations[0].excerpt).toBe("first");
  expect(citations[1].url).toBe("https://ex.com/b");
  expect(citations[2].sourceId).toBe("src-2");
});
```

- [ ] **Step 2: Run tests — expect FAIL on new behavior**

Run: `pnpm --filter @groundfaq/answer-engine exec vitest run src/citations.test.ts`

- [ ] **Step 3: Implement URL normalize + options**

```ts
function normalizeCitationUrl(url: string): string {
  try {
    const u = new URL(url);
    u.hash = "";
    let path = u.pathname;
    if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
    u.pathname = path;
    return u.toString();
  } catch {
    return url.trim().replace(/\/$/, "");
  }
}

export function buildCitations(
  chunks: CitationSourceChunk[],
  options: BuildCitationsOptions = {}
): Citation[] {
  const max = options.max ?? Number.POSITIVE_INFINITY;
  const seen = new Set<string>();
  const out: Citation[] = [];
  for (const chunk of chunks) {
    const key =
      chunk.url != null && chunk.url !== ""
        ? `url::${normalizeCitationUrl(chunk.url)}`
        : `${chunk.sourceId}::${chunk.locator}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const citation: Citation = {
      sourceId: chunk.sourceId,
      title: chunk.title,
      locator: chunk.locator,
      excerpt: chunk.excerpt,
    };
    if ("url" in chunk) citation.url = chunk.url;
    out.push(citation);
    if (out.length >= max) break;
  }
  return out;
}
```

- [ ] **Step 4: Run tests — PASS**

- [ ] **Step 5: Commit**

```bash
git add packages/answer-engine/src/citations.ts packages/answer-engine/src/citations.test.ts
git commit -m "$(cat <<'EOF'
feat: dedupe citations by URL and support max cap

EOF
)"
```

---

### Task 4: Wire policy into `generateAnswer`

**Files:**
- Modify: `apps/web/lib/rag/answer.ts`
- Modify: `apps/web/lib/rag/answer.test.ts`

- [ ] **Step 1: Add failing tests**

```ts
it("strips citations and marks unknown when the model refuses despite retrieval", async () => {
  const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK]);
  const complete = vi.fn(
    async () => "Nie ma informacji na temat tej osoby w dostarczonych źródłach."
  );
  const result = await generateAnswer({
    message: "Kim jest Jan Kowalski?",
    strictMode: "balanced",
    retrieve,
    provider: { complete },
    citationMode: "inline_collapsed",
  });
  expect(result.status).toBe("unknown");
  expect(result.leadForm).toBe(true);
  expect(result.citations).toEqual([]);
  expect(result.answer).not.toMatch(/\[\d+\]/);
});

it("caps citations at 3 and appends markers in inline_collapsed mode", async () => {
  const many = Array.from({ length: 5 }, (_, i) => ({
    ...RETURN_POLICY_CHUNK,
    id: `c-${i}`,
    locator: `offset:${i}`,
    url: `https://example.com/p/${i}`,
    score: 0.9 - i * 0.01,
  }));
  const retrieve = fixtureRetrieve(many);
  const complete = vi.fn(async () => "Returns are allowed within 14 days.");
  const result = await generateAnswer({
    message: "What is the return window?",
    strictMode: "balanced",
    retrieve,
    provider: { complete },
    citationMode: "inline_collapsed",
  });
  expect(result.citations).toHaveLength(3);
  expect(result.answer).toMatch(/\[1\]\[2\]\[3\]$/);
});

it("omits citations entirely when citationMode is off", async () => {
  const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK]);
  const complete = vi.fn(async () => "Returns within 14 days.");
  const result = await generateAnswer({
    message: "What is the return window?",
    strictMode: "balanced",
    retrieve,
    provider: { complete },
    citationMode: "off",
  });
  expect(result.citations).toEqual([]);
  expect(result.answer).not.toMatch(/\[\d+\]/);
});
```

Update existing “caps chunks … at maxChunks” test: citations length may be ≤8 but with default mode and URL dedupe expect `toHaveLength` matching unique URLs among first 8 — fixtures share one URL so expect **1** citation after this change, or give each fixture a unique `url`. Prefer unique URLs in that test:

```ts
url: `https://sparkleclean.example/policies/returns#${i}`,
```

Note: normalize strips hash — use path: `https://sparkleclean.example/policies/returns/${i}`.

- [ ] **Step 2: Run — FAIL**

Run: `pnpm --filter @groundfaq/web exec vitest run lib/rag/answer.test.ts`

- [ ] **Step 3: Implement in `answer.ts`**

Add imports:

```ts
import {
  // ...existing
  isSourceRefusalAnswer,
  isCitationMode,
  type CitationMode,
} from "@groundfaq/answer-engine";
```

Extend input:

```ts
citationMode?: CitationMode;
```

After LLM trim success:

```ts
if (isSourceRefusalAnswer(trimmed)) {
  return {
    status: "unknown",
    reason: "insufficient_evidence",
    answer: trimmed, // keep model’s language-matched refusal OR swap to UNKNOWN_ANSWER_TEXT — F1: keep `trimmed` so PL refusals stay PL
    citations: [],
    leadForm: true,
    usedChunkIds: [],
  };
}

const mode: CitationMode = isCitationMode(input.citationMode ?? "")
  ? input.citationMode!
  : "inline_collapsed";

let citations = buildCitations(
  usedChunks.map((chunk) => ({
    sourceId: chunk.sourceId,
    title: chunk.title,
    locator: chunk.locator,
    url: chunk.url,
    excerpt: chunk.content.slice(0, MAX_CITATION_EXCERPT_CHARS),
  })),
  { max: 3 }
);

if (mode === "off") {
  citations = [];
}

let answer = trimmed;
if (mode === "inline_collapsed" && citations.length > 0) {
  const markers = citations.map((_, i) => `[${i + 1}]`).join("");
  answer = `${trimmed} ${markers}`;
}

return {
  status: sufficiency.status,
  reason: sufficiency.reason,
  answer,
  citations,
  leadForm: false,
  usedChunkIds: usedChunks.map((c) => c.id),
};
```

- [ ] **Step 4: Run — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/web/lib/rag/answer.ts apps/web/lib/rag/answer.test.ts
git commit -m "$(cat <<'EOF'
feat: refuse citations on source denials and respect citation mode

EOF
)"
```

---

### Task 5: DB column `citation_mode`

**Files:**
- Modify: `packages/db/src/schema/tenancy.ts`
- Generate: `packages/db/drizzle/0004_*.sql` via drizzle-kit

- [ ] **Step 1: Add column to schema**

In `agents` table, after `suggestedQuestions`:

```ts
citationMode: text("citation_mode").notNull().default("inline_collapsed"),
```

- [ ] **Step 2: Generate + migrate**

```bash
pnpm db:generate
pnpm db:migrate
```

Expected: migration adds `citation_mode` with default `inline_collapsed`.

- [ ] **Step 3: Seed demo agent (optional update in seed-demo)**

In `apps/web/scripts/seed-demo-tenant.ts` when updating existing agent, also set `citationMode: "inline_collapsed"`.

- [ ] **Step 4: Commit**

```bash
git add packages/db/src/schema/tenancy.ts packages/db/drizzle packages/db/drizzle/meta apps/web/scripts/seed-demo-tenant.ts
git commit -m "$(cat <<'EOF'
feat: add agents.citation_mode column

EOF
)"
```

---

### Task 6: Chat route + Settings UI

**Files:**
- Modify: `apps/web/app/api/v1/chat/route.ts`
- Modify: `apps/web/lib/actions/agent-settings.ts`
- Modify: `apps/web/app/[locale]/(app)/dashboard/settings/agent-settings-form.tsx`
- Modify: `apps/web/app/[locale]/(app)/dashboard/settings/page.tsx`
- Modify: `apps/web/messages/en.json`
- Modify: `apps/web/messages/pl.json`

- [ ] **Step 1: Pass mode from agent in chat route**

```ts
import { isCitationMode } from "@groundfaq/answer-engine";
// ...
citationMode: isCitationMode(agent.citationMode) ? agent.citationMode : "inline_collapsed",
```

inside `generateAnswer({...})`.

- [ ] **Step 2: Settings schema + form**

In `agent-settings.ts`:

```ts
import { CITATION_MODES } from "@groundfaq/answer-engine";
// zod:
citationMode: z.enum(CITATION_MODES),
// parse formData.get("citationMode")
// set on update: citationMode
```

Form: `<select name="citationMode">` with three options; pass `citationMode` prop from page.

i18n keys under `Dashboard.settings`:

```json
"citationMode": "Citations",
"citationModeHint": "How source links appear under answers that state facts.",
"citationOff": "Off",
"citationCollapsed": "Collapsed list only",
"citationInline": "Inline markers + collapsed list"
```

PL equivalents.

- [ ] **Step 3: Manual smoke** — open Settings, save mode `off`, ask factual question in demo (same agent) → no sources. (Demo uses `wk_demo_groundfaq` = demo tenant agent.)

- [ ] **Step 4: Commit**

```bash
git add apps/web/app/api/v1/chat/route.ts apps/web/lib/actions/agent-settings.ts \
  apps/web/app/[locale]/(app)/dashboard/settings \
  apps/web/messages/en.json apps/web/messages/pl.json
git commit -m "$(cat <<'EOF'
feat: wire citation mode through chat API and agent settings

EOF
)"
```

---

### Task 7: Collapsed Sources UI (hero + widget)

**Files:**
- Create: `apps/web/components/chat/SourcesDisclosure.tsx`
- Modify: `apps/web/components/marketing/HeroChatPreview.tsx`
- Modify: `packages/widget/src/widget.ts`
- Rebuild widget if needed: `pnpm build:widget`

- [ ] **Step 1: Create React component**

```tsx
// apps/web/components/chat/SourcesDisclosure.tsx
"use client";

type Citation = { title: string; url?: string | null };

export function SourcesDisclosure({
  citations,
  label,
}: {
  citations: Citation[];
  label: string; // e.g. "Źródła (3)"
}) {
  if (!citations.length) return null;
  return (
    <details className="mt-2 border-t border-[var(--border)] pt-2">
      <summary className="cursor-pointer text-xs font-semibold text-[var(--muted)]">
        {label}
      </summary>
      <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs">
        {citations.map((c, i) => (
          <li key={`${c.url ?? c.title}-${i}`}>
            {c.url ? (
              <a
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--blue)] underline-offset-2 hover:underline"
              >
                {c.title}
              </a>
            ) : (
              <span>{c.title}</span>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
```

- [ ] **Step 2: HeroChatPreview** — replace always-visible `<ul>` with:

```tsx
{m.citations && m.citations.length > 0 ? (
  <SourcesDisclosure
    citations={m.citations}
    label={`${/* sourcesLabel prop */} (${m.citations.length})`}
  />
) : null}
```

Add props `sourcesLabel: string` from CMS/marketing messages (`"Sources"` / `"Źródła"`). Wire from `RenderBlocks` / home where HeroChatPreview is created — grep call sites and pass `t("sourcesLabel")` or hardcode via existing Marketing.home keys:

Add to `Marketing.home`: `"sourcesLabel": "Sources"` / `"Źródła"`.

- [ ] **Step 3: Widget** — replace per-citation open `<details>` loop with one outer `<details>`:

```ts
const details = document.createElement("details");
details.className = "gf-citations";
const summary = document.createElement("summary");
summary.textContent = `${this.strings.citations} (${msg.citations.length})`;
details.appendChild(summary);
const list = document.createElement("ol");
for (const citation of msg.citations) {
  const li = document.createElement("li");
  if (citation.url) {
    const a = document.createElement("a");
    a.href = citation.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = citation.title;
    a.className = "gf-citation-link";
    li.appendChild(a);
  } else {
    li.textContent = citation.title;
  }
  list.appendChild(li);
}
details.appendChild(list);
citationsWrap.appendChild(details);
```

Keep badge before citations. Do not show citations block when array empty.

- [ ] **Step 4: Build widget**

```bash
pnpm build:widget
```

- [ ] **Step 5: Manual verify**

```bash
curl -s -X POST http://localhost:3332/api/v1/chat \
  -H 'Content-Type: application/json' \
  -d '{"widgetKey":"wk_demo_groundfaq","message":"Kim jest Jakub Jóźwiak?"}' | python3 -m json.tool | head -40
```

Expected: `status: "unknown"`, `citations: []`.

Factual question about Lemoon → `citations.length <= 3`, answer may end with `[1][2]…`.

- [ ] **Step 6: Commit**

```bash
git add apps/web/components/chat/SourcesDisclosure.tsx \
  apps/web/components/marketing/HeroChatPreview.tsx \
  apps/web/components/cms/RenderBlocks.tsx \
  apps/web/messages/en.json apps/web/messages/pl.json \
  packages/widget/src/widget.ts packages/widget/dist
git commit -m "$(cat <<'EOF'
feat: collapse citation lists in hero chat and embed widget

EOF
)"
```

---

### Task 8: F1 verification gate

- [ ] **Step 1: Run unit suites**

```bash
pnpm --filter @groundfaq/answer-engine test
pnpm --filter @groundfaq/web exec vitest run lib/rag/answer.test.ts lib/rag/small-talk.test.ts
```

Expected: all PASS.

- [ ] **Step 2: Demo checklist**

1. “siema” → no citations, no NIEZNANE (small talk).
2. “Kim jest Jakub Jóźwiak?” → unknown/refusal, **no** source links.
3. “Czym zajmuje się Lemoon Web?” → confirmed/partial, **≤3** sources, collapsed disclosure.
4. Settings → Citations Off → factual answer has no sources block.

- [ ] **Step 3: Mark F1 done in spec status line** (optional edit to design doc Status: F1 implemented).

- [ ] **Step 4: Stop** — do **not** start F2 until user confirms demo.

---

## Spec coverage (self-review)

| Spec F1 requirement | Task |
| --- | --- |
| No citations on refusal / unknown / small talk | 2, 4 |
| Never confirmed on refusal | 4 |
| Dedup by URL, max 3 | 3, 4 |
| Inline trailing markers for `inline_collapsed` | 4 |
| Collapsed Sources UI | 7 |
| Settings citation mode | 5, 6 |
| Demo verification | 8 |

F2–F4 explicitly deferred.

## Placeholder scan

None intentional. Trailing markers (not sentence-level) match spec F1 acceptance.
