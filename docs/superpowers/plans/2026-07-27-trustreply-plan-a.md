# TrustReply Sub-project 1 — Implementation Plan (Plan A: Foundation + Answer Loop)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a working TrustReply vertical slice: sign up → add URL/PDF → indexed knowledge → widget answers with citations + strict statuses + lead capture on `unknown`.

**Architecture:** Next.js App Router on Vercel; Postgres+pgvector via Drizzle; Redis+BullMQ worker in Docker for crawl/embed; OpenAI (abstracted) for embeddings/chat; Auth.js; public widget script calling `/api/v1/chat`.

**Tech Stack:** TypeScript, Next.js 15, Auth.js (NextAuth v5), Drizzle ORM, PostgreSQL 16 + pgvector, Redis, BullMQ, Vitest, Playwright (smoke), Stripe (Plan B), next-intl (EN/PL).

**Spec:** `docs/superpowers/specs/2026-07-27-trustreply-design.md`

**Plan series (do not mix into this file mid-flight):**
- **Plan A (this file):** foundation + ingest + answer engine + widget + basic dashboard + public demo landing
- **Plan B (next):** contradictions, knowledge health, eval suite, gap loop polish, Stripe metering
- **Plan C (later):** helpdesk light → channels → agency (separate specs)

---

## File structure (create as tasks progress)

```
/
├── apps/web/                          # Next.js app (Vercel)
│   ├── app/
│   │   ├── [locale]/                  # marketing + app routes (en|pl)
│   │   │   ├── (marketing)/page.tsx
│   │   │   ├── (app)/dashboard/...
│   │   │   └── login/register
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── v1/chat/route.ts       # public widget chat
│   │   │   ├── v1/leads/route.ts
│   │   │   ├── agents/...
│   │   │   ├── sources/...
│   │   │   └── stripe/webhook/route.ts  # Plan B
│   │   └── layout.tsx
│   ├── components/
│   ├── lib/
│   │   ├── db/                        # drizzle client + schema imports
│   │   ├── auth.ts
│   │   ├── tenancy.ts                 # requireTenant membership checks
│   │   └── llm/                       # provider abstraction
│   ├── messages/en.json
│   ├── messages/pl.json
│   ├── package.json
│   └── vitest.config.ts
├── packages/
│   ├── db/                            # shared schema + migrations
│   │   ├── src/schema/*.ts
│   │   ├── drizzle.config.ts
│   │   └── src/index.ts
│   ├── answer-engine/                 # pure logic: retrieve, gate, cite
│   │   ├── src/
│   │   │   ├── chunk.ts
│   │   │   ├── retrieve.ts
│   │   │   ├── sufficiency.ts
│   │   │   ├── citations.ts
│   │   │   ├── answer-status.ts
│   │   │   └── index.ts
│   │   └── src/*.test.ts
│   └── widget/                        # embeddable bundle
│       ├── src/widget.ts
│       └── vite.config.ts
├── apps/worker/                       # Docker BullMQ worker
│   ├── src/
│   │   ├── index.ts
│   │   ├── queues.ts
│   │   ├── jobs/crawl.ts
│   │   ├── jobs/ingest-file.ts
│   │   └── jobs/embed.ts
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml                 # postgres, redis, worker
├── package.json                       # pnpm workspace
├── pnpm-workspace.yaml
├── .env.example
└── README.md
```

---

### Task 1: Monorepo scaffold

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `.env.example`, `README.md`
- Create: `apps/web/package.json`, `apps/worker/package.json`
- Create: `packages/db/package.json`, `packages/answer-engine/package.json`, `packages/widget/package.json`
- Create: `docker-compose.yml`

- [ ] **Step 1: Initialize pnpm workspace root**

```json
// package.json
{
  "name": "trustreply",
  "private": true,
  "packageManager": "pnpm@9.15.0",
  "scripts": {
    "dev": "pnpm --filter @trustreply/web dev",
    "dev:worker": "pnpm --filter @trustreply/worker dev",
    "test": "pnpm -r test",
    "db:generate": "pnpm --filter @trustreply/db generate",
    "db:migrate": "pnpm --filter @trustreply/db migrate",
    "build": "pnpm -r build"
  }
}
```

```yaml
# pnpm-workspace.yaml
packages:
  - "apps/*"
  - "packages/*"
```

- [ ] **Step 2: Add Docker Compose for Postgres+pgvector and Redis**

```yaml
# docker-compose.yml
services:
  postgres:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_USER: trustreply
      POSTGRES_PASSWORD: trustreply
      POSTGRES_DB: trustreply
    ports:
      - "5432:5432"
    volumes:
      - ./docker/data/postgres:/var/lib/postgresql/data
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

- [ ] **Step 3: Write `.env.example`**

```bash
DATABASE_URL=postgresql://trustreply:trustreply@localhost:5432/trustreply
REDIS_URL=redis://localhost:6379
AUTH_SECRET=replace-me-with-long-random
AUTH_URL=http://localhost:3000
OPENAI_API_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

- [ ] **Step 4: Start infra and verify**

Run:
```bash
docker compose up -d
docker compose ps
```
Expected: `postgres` and `redis` healthy/up.

- [ ] **Step 5: Commit**

```bash
git add package.json pnpm-workspace.yaml docker-compose.yml .env.example README.md .gitignore
git commit -m "chore: scaffold TrustReply pnpm monorepo and local Docker infra"
```

---

### Task 2: Database schema package

**Files:**
- Create: `packages/db/src/schema/tenancy.ts`
- Create: `packages/db/src/schema/knowledge.ts`
- Create: `packages/db/src/schema/chat.ts`
- Create: `packages/db/src/schema/jobs.ts`
- Create: `packages/db/src/index.ts`
- Create: `packages/db/drizzle.config.ts`
- Create: `packages/db/package.json`

- [ ] **Step 1: Add package deps**

`packages/db/package.json` name `@trustreply/db`, deps: `drizzle-orm`, `postgres`; devDeps: `drizzle-kit`, `typescript`, `vitest`.

- [ ] **Step 2: Write tenancy schema**

```ts
// packages/db/src/schema/tenancy.ts
import {
  pgTable, uuid, text, timestamp, uniqueIndex
} from "drizzle-orm/pg-core";

export const tenants = pgTable("tenants", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull(),
  name: text("name"),
  emailVerified: timestamp("email_verified", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("users_email_uidx").on(t.email)]);

export const memberships = pgTable("memberships", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("owner"), // owner|admin|member
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("memberships_tenant_user_uidx").on(t.tenantId, t.userId)]);

export const agents = pgTable("agents", {
  id: uuid("id").defaultRandom().primaryKey(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  primaryDomain: text("primary_domain"),
  strictMode: text("strict_mode").notNull().default("balanced"), // loose|balanced|strict|quotes_only
  widgetKey: text("widget_key").notNull(),
  brandColor: text("brand_color").default("#0F766E"),
  languages: text("languages").array().notNull().default(["en", "pl"]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
```

- [ ] **Step 3: Write knowledge + chat + jobs schemas**

Include tables from spec: `sources`, `documents`, `chunks` (with `vector(1536)` via `pgvector` drizzle type), `conversations`, `messages`, `leads`, `knowledge_gaps`, `jobs`, `usage_events`.  
`chunks` must include: `tenantId`, `agentId`, `sourceId`, `documentId`, `content`, `contentHash`, `locator`, `language`, `trustLevel`, `embedding`, `fts` (tsvector generated or maintained in worker).

- [ ] **Step 4: Enable pgvector in a SQL migration preamble**

First migration SQL must run: `CREATE EXTENSION IF NOT EXISTS vector;`

- [ ] **Step 5: Generate and apply migrations**

Run:
```bash
pnpm db:generate
pnpm db:migrate
```
Expected: tables exist in local Postgres.

- [ ] **Step 6: Commit**

```bash
git commit -m "feat(db): add multi-tenant TrustReply schema with pgvector chunks"
```

---

### Task 3: Answer-engine pure package (TDD)

**Files:**
- Create: `packages/answer-engine/src/chunk.ts`
- Create: `packages/answer-engine/src/chunk.test.ts`
- Create: `packages/answer-engine/src/sufficiency.ts`
- Create: `packages/answer-engine/src/sufficiency.test.ts`
- Create: `packages/answer-engine/src/answer-status.ts`
- Create: `packages/answer-engine/src/answer-status.test.ts`
- Create: `packages/answer-engine/src/citations.ts`
- Create: `packages/answer-engine/src/citations.test.ts`

- [ ] **Step 1: Write failing chunk test**

```ts
// packages/answer-engine/src/chunk.test.ts
import { describe, expect, it } from "vitest";
import { chunkText } from "./chunk";

describe("chunkText", () => {
  it("splits long text into overlapping chunks under max chars", () => {
    const text = "a".repeat(5000);
    const chunks = chunkText(text, { maxChars: 1000, overlap: 100 });
    expect(chunks.length).toBeGreaterThan(4);
    expect(chunks.every((c) => c.content.length <= 1000)).toBe(true);
  });
});
```

- [ ] **Step 2: Run test — expect FAIL**

Run: `pnpm --filter @trustreply/answer-engine test`

- [ ] **Step 3: Implement `chunkText`**

```ts
// packages/answer-engine/src/chunk.ts
export type Chunk = { content: string; start: number; end: number };

export function chunkText(
  text: string,
  opts: { maxChars: number; overlap: number }
): Chunk[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const { maxChars, overlap } = opts;
  const out: Chunk[] = [];
  let start = 0;
  while (start < cleaned.length) {
    const end = Math.min(cleaned.length, start + maxChars);
    out.push({ content: cleaned.slice(start, end), start, end });
    if (end === cleaned.length) break;
    start = Math.max(0, end - overlap);
  }
  return out;
}
```

- [ ] **Step 4: Run tests — expect PASS**

- [ ] **Step 5: Write sufficiency + status tests (failing first)**

```ts
// packages/answer-engine/src/sufficiency.test.ts
import { describe, expect, it } from "vitest";
import { assessSufficiency } from "./sufficiency";

describe("assessSufficiency", () => {
  it("returns unknown when no chunks", () => {
    expect(assessSufficiency({ chunkScores: [], strictMode: "strict" })).toEqual({
      status: "unknown",
      reason: "no_evidence",
    });
  });

  it("returns confirmed for high top score in balanced mode", () => {
    expect(
      assessSufficiency({ chunkScores: [0.82, 0.5], strictMode: "balanced" }).status
    ).toBe("confirmed");
  });

  it("returns partial for mid scores in strict mode", () => {
    expect(
      assessSufficiency({ chunkScores: [0.55], strictMode: "strict" }).status
    ).toBe("partial");
  });
});
```

Implement thresholds:
- `strict` / `quotes_only`: confirmed ≥ 0.75, partial ≥ 0.55, else unknown
- `balanced`: confirmed ≥ 0.65, partial ≥ 0.45
- `loose`: confirmed ≥ 0.55, partial ≥ 0.35

- [ ] **Step 6: Citation helper tests + impl**

`buildCitations(chunks)` returns `{ sourceId, title, locator, url?, excerpt }[]` — one per used chunk, de-duped by `sourceId+locator`.

- [ ] **Step 7: Commit**

```bash
git commit -m "feat(answer-engine): chunking, sufficiency gates, and citations"
```

---

### Task 4: Next.js web app + Auth.js

**Files:**
- Create: `apps/web/*` Next.js app with App Router
- Create: `apps/web/lib/auth.ts`
- Create: `apps/web/app/api/auth/[...nextauth]/route.ts`
- Create: `apps/web/app/[locale]/(auth)/register/page.tsx`
- Create: `apps/web/app/[locale]/(auth)/login/page.tsx`
- Create: `apps/web/lib/tenancy.ts`

- [ ] **Step 1: Scaffold Next.js in `apps/web`**

```bash
pnpm create next-app@latest apps/web --typescript --eslint --app --src-dir=false --tailwind --import-alias "@/*" --use-pnpm
```

Add deps: `next-auth@beta`, `@auth/drizzle-adapter` (or credentials-only with Drizzle users), `drizzle-orm`, `postgres`, `next-intl`, `@trustreply/db`.

- [ ] **Step 2: Auth config — credentials + register creates tenant**

On register:
1. Insert `users` row
2. Insert `tenants` row (name from company field)
3. Insert `memberships` owner
4. Insert default `agents` row with random `widgetKey`

- [ ] **Step 3: `requireMembership(userId, tenantId)` helper**

```ts
// apps/web/lib/tenancy.ts
import { db } from "@/lib/db";
import { memberships } from "@trustreply/db";
import { and, eq } from "drizzle-orm";

export async function requireMembership(userId: string, tenantId: string) {
  const rows = await db
    .select()
    .from(memberships)
    .where(and(eq(memberships.userId, userId), eq(memberships.tenantId, tenantId)))
    .limit(1);
  if (!rows[0]) throw new Error("FORBIDDEN");
  return rows[0];
}
```

- [ ] **Step 4: Integration test — register isolates tenants**

Write Vitest/node test (or script) that creates two tenants and asserts agent of A is not readable under membership of B. Prefer automated test in `apps/web/lib/tenancy.test.ts` with test DB.

- [ ] **Step 5: Manual verify**

Run `pnpm dev`, register two accounts, confirm separate dashboard empty states.

- [ ] **Step 6: Commit**

```bash
git commit -m "feat(web): Auth.js registration creating tenant, membership, default agent"
```

---

### Task 5: Sources API + enqueue crawl/ingest jobs

**Files:**
- Create: `apps/web/app/api/agents/[agentId]/sources/route.ts`
- Create: `apps/web/app/api/agents/[agentId]/sources/upload/route.ts`
- Create: `apps/worker/src/queues.ts`
- Create: `apps/worker/src/jobs/crawl.ts`
- Create: `apps/worker/src/jobs/ingest-file.ts`
- Create: `apps/worker/src/jobs/embed.ts`
- Create: `apps/worker/src/index.ts`
- Create: `apps/worker/Dockerfile`

- [ ] **Step 1: Define BullMQ queues**

```ts
// apps/worker/src/queues.ts
import { Queue } from "bullmq";
import IORedis from "ioredis";

export const connection = new IORedis(process.env.REDIS_URL!, { maxRetriesPerRequest: null });
export const crawlQueue = new Queue("crawl", { connection });
export const ingestQueue = new Queue("ingest-file", { connection });
export const embedQueue = new Queue("embed", { connection });
```

- [ ] **Step 2: POST `/api/agents/:agentId/sources` with `{ url }`**

Auth + membership check → insert `sources` (type=`url`, status=`pending`) → insert `jobs` → `crawlQueue.add(...)`.

- [ ] **Step 3: Implement crawl worker (MVP)**

- Fetch robots-aware? (optional v1 skip; document)
- Resolve sitemap.xml if present; else BFS same-host links depth ≤ 2, max pages from plan (Free=25 hardcode for now)
- Extract main text (readability/`@mozilla/readability` + linkedom OR cheerio)
- Upsert `documents` by `content_hash`
- `chunkText` → insert `chunks` without embeddings
- Enqueue `embed` jobs per document

- [ ] **Step 4: File upload PDF/DOCX/TXT**

Parse with `pdf-parse` / `mammoth` / raw text → same document/chunk/embed path.

- [ ] **Step 5: Embed worker**

Call `llm.embeddings.embedDocuments(texts)` → update `chunks.embedding`. Mark source `ready` when all chunks embedded.

- [ ] **Step 6: Smoke test locally**

```bash
docker compose up -d
pnpm dev
pnpm dev:worker
# add https://example.com via UI or curl
```
Expected: source status → `ready`, chunks count > 0.

- [ ] **Step 7: Commit**

```bash
git commit -m "feat: crawl/ingest/embed workers and sources API"
```

---

### Task 6: Chat API with hybrid retrieval + grounded answers

**Files:**
- Create: `packages/answer-engine/src/retrieve.ts` (interfaces; DB query lives in web)
- Create: `apps/web/lib/llm/provider.ts`
- Create: `apps/web/lib/rag/hybrid-search.ts`
- Create: `apps/web/lib/rag/answer.ts`
- Create: `apps/web/app/api/v1/chat/route.ts`
- Create: `apps/web/lib/rag/answer.test.ts` (fixture KB)

- [ ] **Step 1: LLM provider abstraction**

```ts
// apps/web/lib/llm/provider.ts
export interface LlmProvider {
  embed(texts: string[]): Promise<number[][]>;
  complete(input: {
    system: string;
    user: string;
  }): Promise<string>;
}

export function createLlmProvider(): LlmProvider {
  // OpenAI implementation; throw if OPENAI_API_KEY missing
}
```

- [ ] **Step 2: Hybrid search**

For `agentId` + query:
1. Embed query
2. Vector cosine top 20 (`chunks.embedding <=> queryEmbedding`) filtered by `tenant_id`/`agent_id`
3. FTS top 20 (`to_tsvector` / `plainto_tsquery`)
4. Merge by id, simple score = `0.6*vector + 0.4*fts` (normalize)
5. Take top 8 for generation

- [ ] **Step 3: Write fixture test for answer statuses**

Seed 2–3 chunks about a fake cleaning company return policy (14 days). Assert:
- “What is the return window?” → `confirmed` + citation
- “Do you offer helicopter tours?” → `unknown`
- Never includes facts absent from chunks

- [ ] **Step 4: Implement `/api/v1/chat`**

Public body: `{ widgetKey, message, conversationId? }`  
Resolve agent by `widgetKey` → create/load conversation → retrieve → `assessSufficiency` → if unknown, return status without LLM inventing → else generate with system prompt:

```
You are TrustReply for this business. Answer ONLY using the provided sources.
If sources are insufficient, say you do not know.
Never invent prices, dates, or policies.
Return concise answer text; citations are attached separately by the server.
```

Persist `messages` with status + citations JSON.  
If status `unknown`, include `leadForm: true` in response.

- [ ] **Step 5: Manual curl test**

```bash
curl -s localhost:3000/api/v1/chat \
  -H 'content-type: application/json' \
  -d '{"widgetKey":"...","message":"What are your opening hours?"}'
```

- [ ] **Step 6: Commit**

```bash
git commit -m "feat: hybrid RAG chat API with confirmed/partial/unknown statuses"
```

---

### Task 7: Embeddable widget

**Files:**
- Create: `packages/widget/src/widget.ts`
- Create: `packages/widget/src/styles.css`
- Create: `packages/widget/vite.config.ts`
- Create: `apps/web/public/widget.js` (built artifact copied on build)
- Modify: `apps/web/app/[locale]/(app)/dashboard/agents/[id]/install/page.tsx`

- [ ] **Step 1: Widget API**

Script tag:
```html
<script
  src="https://app.trustreply.local/widget.js"
  data-widget-key="wk_xxx"
  data-api-base="https://app.trustreply.local"
  async></script>
```

UI: launcher button, panel, AI disclosure (“You are chatting with AI” / PL equivalent), message list, citation expanders, lead form when `leadForm: true`.

- [ ] **Step 2: Build widget with Vite IIFE**

Output single `widget.js` + inline CSS.

- [ ] **Step 3: Install page shows snippet to copy**

- [ ] **Step 4: Manual test on a static HTML file**

- [ ] **Step 5: Commit**

```bash
git commit -m "feat(widget): embeddable chat with citations and lead form"
```

---

### Task 8: Admin dashboard (minimal)

**Files:**
- Create: `apps/web/app/[locale]/(app)/dashboard/page.tsx`
- Create: `apps/web/app/[locale]/(app)/dashboard/sources/page.tsx`
- Create: `apps/web/app/[locale]/(app)/dashboard/conversations/page.tsx`
- Create: `apps/web/app/[locale]/(app)/dashboard/leads/page.tsx`
- Create: `apps/web/app/[locale]/(app)/dashboard/settings/page.tsx`
- Create: `apps/web/app/api/v1/leads/route.ts`

- [ ] **Step 1: Sources page** — list sources/status, add URL, upload file, trigger re-crawl

- [ ] **Step 2: Conversations page** — list threads + message status badges

- [ ] **Step 3: Leads API + page**

POST `/api/v1/leads` `{ widgetKey, conversationId, email?, phone?, note? }` stores lead + conversation summary (last N messages concatenated).

- [ ] **Step 4: Settings** — strict mode select, brand color, language

- [ ] **Step 5: Commit**

```bash
git commit -m "feat(dashboard): sources, conversations, leads, and agent settings"
```

---

### Task 9: Marketing landing + public demo (validation surface)

**Files:**
- Create: `apps/web/app/[locale]/(marketing)/page.tsx`
- Create: `apps/web/app/[locale]/(marketing)/pricing/page.tsx`
- Create: `apps/web/app/[locale]/(marketing)/demo/page.tsx`
- Create: `apps/web/messages/en.json`
- Create: `apps/web/messages/pl.json`
- Create: seed script `apps/web/scripts/seed-demo-tenant.ts`

- [ ] **Step 1: Landing copy (EN+PL)** aligned to promise: sources-only + proof + leads for service businesses

- [ ] **Step 2: Seed demo tenant** with fixture FAQ pages for a fictional service company; expose demo `widgetKey` on `/demo`

- [ ] **Step 3: Pricing page** shows Free / Starter / Growth (Stripe checkout wired in Plan B; buttons can be “Join waitlist” or mailto until Plan B)

- [ ] **Step 4: Playwright smoke**

```ts
// apps/web/e2e/demo.spec.ts
test("demo page loads widget shell", async ({ page }) => {
  await page.goto("/en/demo");
  await expect(page.getByText(/chatting with AI/i)).toBeVisible();
});
```

- [ ] **Step 5: Commit**

```bash
git commit -m "feat(marketing): EN/PL landing, pricing, and public demo tenant"
```

---

### Task 10: Hardening pass for Plan A exit criteria

**Files:**
- Modify: chat route rate limiting (per widgetKey IP)
- Create: `apps/web/lib/usage.ts` — count messages; Free=50/mo soft limit
- Create: `README.md` runbook

- [ ] **Step 1: Usage counter on each successful chat**

- [ ] **Step 2: README** — how to run docker, migrate, web, worker, seed demo

- [ ] **Step 3: Full manual checklist**

1. Register  
2. Crawl a small site  
3. Upload a PDF  
4. Ask in-dashboard preview + widget  
5. Force unknown → submit lead  
6. Verify lead in dashboard  
7. Confirm second tenant cannot see first tenant data  

- [ ] **Step 4: Commit**

```bash
git commit -m "chore: Plan A hardening — usage limits, rate limit, runbook"
```

---

## Plan A done when

- [ ] Local docker + web + worker run from README
- [ ] Tenant isolation test passes
- [ ] Answer-engine unit tests pass
- [ ] Fixture chat test: confirmed + unknown paths
- [ ] Widget produces lead on unknown
- [ ] EN/PL landing + `/demo` live locally
- [ ] Spec core loop covered (auth, crawl, PDF, hybrid answer, citations, strict, widget, leads, history, basic limits)

**Then:** write Plan B for contradictions / health / evals / Stripe; run validation outreach using `/demo` + landing (user step 2).

---

## Self-review (Plan A vs spec)

| Spec requirement | Task |
| --- | --- |
| Auth + tenants | Task 4 |
| Domain crawl + PDF/DOCX/TXT | Task 5 |
| Hybrid retrieval + statuses + citations + strict | Tasks 3, 6 |
| Widget + AI disclosure | Task 7 |
| History + lead form + dashboard gaps (basic) | Task 8 (`knowledge_gaps` table write on unknown; full gap loop UI in Plan B) |
| Usage limits | Task 10 |
| EN/PL + landing/demo | Task 9 |
| Contradictions / health / eval suite / Stripe Growth metering | **Deferred to Plan B** (called out above) |
| Helpdesk / channels / agency | Out of sub-project 1 |

**Placeholder scan:** none intentional; queue choice locked to **BullMQ+Redis** for Docker parity.  
**Type consistency:** `strictMode` values `loose|balanced|strict|quotes_only`; answer `confirmed|partial|unknown`.
