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

Visit `http://localhost:3000` — it redirects into `/en` (or `/pl`) and to `/login` or `/dashboard`
depending on whether you're signed in. Use `/en/register` to create a company workspace, which also
creates a default agent with a `wk_...` widget key shown on the dashboard.

### Monorepo scripts

| Script | Purpose |
|--------|---------|
| `pnpm dev` | Web app (Next.js, `apps/web`) |
| `pnpm dev:worker` | Background worker (later tasks) |
| `pnpm test` / `pnpm build` | Run across workspace packages |
| `pnpm db:generate` / `pnpm db:migrate` | Drizzle schema |

### Monorepo layout

| Path | Package |
|------|---------|
| `apps/web` | Next.js (App Router) web app with Auth.js credentials login/registration |
| `apps/worker` | Background worker (coming in a later task) |
| `packages/db` | Database schema and migrations |
| `packages/answer-engine` | Answer retrieval and generation |
| `packages/widget` | Embeddable FAQ widget |

Application code and database schema are added across tasks; crawling, the chat API, the embeddable
widget, and billing are not implemented yet.
