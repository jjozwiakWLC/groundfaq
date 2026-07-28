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

### Monorepo scripts

| Script | Purpose |
|--------|---------|
| `pnpm dev` | Web app (later tasks) |
| `pnpm dev:worker` | Background worker (later tasks) |
| `pnpm test` / `pnpm build` | Run across workspace packages |
| `pnpm db:generate` / `pnpm db:migrate` | Drizzle schema (later tasks) |

### Monorepo layout

| Path | Package |
|------|---------|
| `apps/web` | Next.js web app (coming in a later task) |
| `apps/worker` | Background worker (coming in a later task) |
| `packages/db` | Database schema and migrations |
| `packages/answer-engine` | Answer retrieval and generation |
| `packages/widget` | Embeddable FAQ widget |

Application code and database schema are added in subsequent tasks. This repo currently provides the pnpm workspace scaffold and local Docker infrastructure.
