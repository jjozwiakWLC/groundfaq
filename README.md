# GroundFAQ

GroundFAQ is a verified answer engine for service businesses. It helps teams publish accurate, grounded answers to customer questions using their own knowledge base.

## Local development

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- [pnpm](https://pnpm.io/) 9.x

### Start infrastructure

Install workspace dependencies, copy environment variables, and start Postgres (with pgvector) and Redis:

```bash
pnpm install
cp .env.example .env
docker compose up -d
docker compose ps
```

You should see `postgres` and `redis` running. Postgres is exposed on host port **55432** (see `.env.example`) to avoid clashes with other local Postgres instances.

### Run the web app

The web app needs its own env file (gitignored) alongside the workspace one:

```bash
cp .env.example apps/web/.env.local
```

Then apply the database schema and start the dev server:

```bash
pnpm db:migrate
pnpm dev
```

Visit `http://localhost:3000` — unauthenticated visitors see the marketing landing at `/en`
(or `/pl`); signed-in users go to `/dashboard`. Use `/en/register` to create a company
workspace, which also creates a default agent with a `wk_...` widget key shown on the dashboard.

### Seed the public demo

The `/en/demo` page loads an embeddable widget backed by a shared demo tenant. Seed it once:

```bash
pnpm seed:demo
```

This upserts fixture FAQ chunks for widget key `wk_demo_groundfaq` (override with
`NEXT_PUBLIC_DEMO_WIDGET_KEY` in `.env`). Then visit `/en/demo` and open the chat bubble.

**Manual check:** landing (`/en`), pricing (`/en/pricing`), demo widget answers a seeded
question (e.g. “How long does shipping take?”), dashboard sources/conversations/leads/settings
pages load for a signed-in tenant.

### Run the worker

The worker crawls URLs, parses uploaded files, and generates embeddings — it needs Postgres and
Redis (from `docker compose up -d`) and, for embeddings, a real `OPENAI_API_KEY` in `.env`:

```bash
pnpm dev:worker
```

See `apps/worker/README.md` for the crawl/ingest/embed design and known v1 limitations (no
robots.txt, 25-page/depth-2 crawl cap, no binary file persistence).

Adding a source: `POST /api/agents/:agentId/sources` with `{ "url": "https://..." }` (requires an
authenticated session and tenant membership) enqueues a crawl job; `POST
/api/agents/:agentId/sources/upload` (multipart, field name `file`) accepts a PDF/DOCX/TXT and
enqueues an ingest job. `GET /api/agents/:agentId/sources` lists an agent's sources and their
status (`pending → crawling → ready` or `error`).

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
