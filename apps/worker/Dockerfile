# GroundFAQ worker — processes crawl/ingest-file/embed BullMQ jobs.
#
# Built from the monorepo root so pnpm workspace deps (@groundfaq/db,
# @groundfaq/answer-engine) resolve correctly, e.g.:
#   docker build -f apps/worker/Dockerfile -t groundfaq-worker .
FROM node:24-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS deps
WORKDIR /app
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY apps/worker/package.json apps/worker/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/db/package.json packages/db/package.json
COPY packages/answer-engine/package.json packages/answer-engine/package.json
COPY packages/widget/package.json packages/widget/package.json
RUN pnpm install --frozen-lockfile

FROM deps AS runner
WORKDIR /app
COPY . .
ENV NODE_ENV=production
USER node
CMD ["pnpm", "--filter", "@groundfaq/worker", "start"]
