# @groundfaq/worker

BullMQ worker that processes three Redis-backed queues:

| Queue | Job data | Handler |
|-------|----------|---------|
| `crawl` | `{ jobId, sourceId, agentId, tenantId, url }` | `src/jobs/crawl.ts` |
| `ingest-file` | `{ jobId, sourceId, agentId, tenantId, filename, mimeType, contentBase64 }` | `src/jobs/ingest-file.ts` |
| `embed` | `{ jobId, tenantId, agentId, sourceId, documentId }` | `src/jobs/embed.ts` |

Producers (`apps/web/lib/queues.ts` and, internally, the crawl/ingest-file jobs themselves for
chaining into `embed`) add jobs; `src/index.ts` starts one `Worker` per queue and delegates to a
plain `run*(data)` function per job so the core logic is directly unit/integration-testable without
a real BullMQ `Job` object (see `../../scripts/smoke-crawl.ts`).

Every enqueue is paired with a `jobs` DB row (status `pending → running → completed|failed`) so job
history/errors survive independently of Redis.

## Run locally

```bash
docker compose up -d      # postgres + redis, from the repo root
pnpm install
pnpm dev:worker            # tsx watch src/index.ts
```

Reads `DATABASE_URL`, `REDIS_URL`, `OPENAI_API_KEY` from the environment (via `dotenv/config`,
falling back to the same local-docker defaults as `apps/web/lib/db.ts` if unset).

## Crawl worker (v1 / MVP) — known limitations

- **robots.txt is not consulted.** v1 crawls same-host pages unconditionally. This is acceptable
  for tenants crawling their own site during onboarding, but must be fixed (fetch + respect
  `Disallow`) before crawling arbitrary third-party domains at any real scale.
- **Sitemap support is flat-only.** `GET {origin}/sitemap.xml` is tried first; only a plain
  `<urlset><url><loc>...</loc></url></urlset>` is understood. Sitemap *index* files (a sitemap of
  sitemaps) are not expanded — the crawler falls back to the BFS crawl instead.
- **BFS fallback** visits same-host links breadth-first, capped at depth ≤ 2 and **25 pages total**
  (`MAX_DEPTH`/`MAX_PAGES` in `src/jobs/crawl.ts`). Non-HTML links (assets, docs, mailto/tel, other
  hosts) are filtered by `src/lib/crawl-links.ts`.
- **Extraction** uses `cheerio`: strips `script/style/nav/header/footer/iframe/form`, then prefers
  `<main>`/`<article>` content over the full `<body>`.
- **Idempotency**: `documents` are upserted on `(source_id, content_hash)` — re-crawling a page
  whose extracted text hasn't changed is a no-op (no duplicate chunks/embeddings). A content change
  produces a *new* document row (new hash) rather than mutating the old one, so re-crawls
  accumulate document versions per source; pruning stale versions is left for a later task.

## File uploads (PDF/DOCX/TXT) — storage choice

Uploaded files are **not persisted to disk or object storage** in this MVP. The web route
(`apps/web/app/api/agents/[agentId]/sources/upload/route.ts`) base64-encodes the file into the
`ingest-file` job payload (capped at 10MB); `src/jobs/ingest-file.ts` decodes it, extracts text
(`pdf-parse` / `mammoth` / raw UTF-8), and discards the buffer once `documents`/`chunks` are
written. Only the extracted text is retained. For production, swap this for object storage (S3)
and pass a storage key in the job payload instead of the raw bytes.

## Embeddings

`src/jobs/embed.ts` calls OpenAI `text-embedding-3-small` (1536 dims, matching the
`chunks.embedding` column) via `OPENAI_API_KEY`. If the key is missing, the job **fails loudly**
(and the owning `source` moves to `status: "error"` with a clear message) instead of writing
fabricated vectors — grounded answers depend on real embeddings.

A source flips to `status: "ready"` once every chunk belonging to it has a non-null embedding
(checked after each embed job and, defensively, right after crawl/ingest-file if they produced no
new embeddable chunks at all).

## Testing

```bash
pnpm --filter @groundfaq/worker test   # vitest: pure helpers (hash, URL filtering, HTML extraction)
pnpm smoke:crawl                        # from repo root — full crawl→chunk→fts integration test
                                         # against a mocked-fetch fixture site + real Postgres
```
