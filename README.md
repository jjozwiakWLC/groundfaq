# GroundFAQ

GroundFAQ is a verified answer engine for service businesses. It helps teams publish accurate, grounded answers to customer questions using their own knowledge base.

## Local development runbook

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- [pnpm](https://pnpm.io/) 9.x
- An [OpenAI API key](https://platform.openai.com/api-keys) for embeddings and chat (required for crawl indexing and widget answers)

### 1. Start infrastructure

```bash
pnpm install
cp .env.example .env
docker compose up -d
docker compose ps
```

You should see `postgres` and `redis` running. Postgres is exposed on host port **55432** (see `.env.example`) to avoid clashes with other local Postgres instances.

Set `OPENAI_API_KEY` in `.env` before running the worker or asking questions in the widget — without it, embedding jobs and chat answers will fail.

### 2. Configure the web app

The web app needs its own env file (gitignored) alongside the workspace one:

```bash
cp .env.example apps/web/.env.local
```

Ensure `DATABASE_URL` points at the Docker Postgres (default in `.env.example`):

```
DATABASE_URL=postgresql://groundfaq:groundfaq@localhost:55432/groundfaq
```

Apply the database schema:

```bash
pnpm db:migrate
```

### 3. Seed the public demo

The `/en/demo` page loads an embeddable widget backed by a shared demo tenant. Seed it once:

```bash
pnpm seed:demo
```

This upserts fixture FAQ chunks for widget key `wk_demo_groundfaq` (override with
`NEXT_PUBLIC_DEMO_WIDGET_KEY` in `.env`). Then visit `/en/demo` and open the chat bubble.

### 4. Run the web app and worker

In one terminal:

```bash
pnpm dev
```

In a second terminal:

```bash
pnpm dev:worker
```

The worker crawls URLs, parses uploaded files, and generates embeddings — it needs Postgres,
Redis (from `docker compose up -d`), and a real `OPENAI_API_KEY` in `.env`.

Visit `http://localhost:3000` — unauthenticated visitors see the marketing landing at `/en`
(or `/pl`); signed-in users go to `/dashboard`. Use `/en/register` to create a company
workspace, which also creates a default agent with a `wk_...` widget key shown on the dashboard.

### Sources API

Adding a source: `POST /api/agents/:agentId/sources` with `{ "url": "https://..." }` (requires an
authenticated session and tenant membership) enqueues a crawl job; `POST
/api/agents/:agentId/sources/upload` (multipart, field name `file`) accepts a PDF/DOCX/TXT and
enqueues an ingest job. `GET /api/agents/:agentId/sources` lists an agent's sources and their
status (`pending → crawling → ready` or `error`).

See `apps/worker/README.md` for the crawl/ingest/embed design and known v1 limitations (no
robots.txt, 25-page/depth-2 crawl cap, no binary file persistence).

### Plan limits (Free tier)

- **50 messages/month** per tenant (counted via `usage_events` in Postgres). Exceeding the limit returns HTTP 429 with an upgrade message from `/api/v1/chat`.
- **30 requests/minute** per widget key + client IP (in-memory rate limit on the web app process).

### Monorepo scripts

| Script | Purpose |
|--------|---------|
| `pnpm dev` | Web app (Next.js, `apps/web`) |
| `pnpm dev:worker` | Background worker (crawl/ingest-file/embed BullMQ processors) |
| `pnpm smoke:crawl` | Integration smoke test: runs the crawl job against a fixture site |
| `pnpm seed:demo` | Seed public demo tenant + FAQ chunks for `/demo` |
| `pnpm test` / `pnpm build` | Run across workspace packages |
| `pnpm db:generate` / `pnpm db:migrate` | Drizzle schema |

### Monorepo layout

| Path | Package |
|------|---------|
| `apps/web` | Next.js (App Router) web app: Auth.js, dashboard, marketing, Sources API |
| `apps/worker` | BullMQ worker: crawl, file ingest (PDF/DOCX/TXT), embeddings |
| `packages/db` | Database schema and migrations |
| `packages/answer-engine` | Answer retrieval and generation |
| `packages/widget` | Embeddable FAQ widget |

Application code and database schema are added across tasks; billing (Stripe) is deferred to Plan B.

---

## Manual verification checklist (Plan A exit)

Run through this after `docker compose up`, `pnpm db:migrate`, `pnpm seed:demo`, `pnpm dev`, and `pnpm dev:worker` are all healthy.

1. **Register** — Create a workspace at `/en/register`; confirm redirect to `/dashboard` and a `wk_...` widget key is visible.
2. **Crawl a small site** — In dashboard → Sources, add a URL (e.g. a small docs site). Wait for status `ready` in the worker logs.
3. **Upload a PDF** — Upload a PDF/DOCX/TXT on Sources; confirm it moves to `ready`.
4. **Ask in widget** — Embed or use the demo page; ask a question covered by your sources. Confirm an answer with citations (or `partial`/`unknown` as appropriate).
5. **Force unknown → lead** — Ask something not in the KB; confirm the lead form appears in the widget.
6. **Verify lead in dashboard** — Submit the lead form; confirm it appears under dashboard → Leads.
7. **Second tenant isolation** — Register a second workspace. Confirm tenant B cannot see tenant A's sources, conversations, or leads (dashboard scoped to own tenant only).
8. **Demo page** — Visit `/en/demo`; seeded question (e.g. “How long does shipping take?”) returns a grounded answer.
9. **Marketing** — Landing (`/en`, `/pl`) and pricing (`/en/pricing`) load.

### Automated tenancy test

The integration test in `apps/web/lib/tenancy.test.ts` exercises `requireMembership` against real Postgres. It skips when Docker is not running; set `REQUIRE_DB_TESTS=1` (or export `DATABASE_URL`) in CI to fail instead of skip when the database is unreachable.

```bash
pnpm test
```
