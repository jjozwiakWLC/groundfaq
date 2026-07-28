/**
 * Smoke test for Task 5: exercises the real crawl job processor
 * (`apps/worker/src/jobs/crawl.ts`) end-to-end against a real Postgres
 * database, with `global.fetch` mocked to serve a tiny 3-page fixture site
 * instead of hitting the network. No BullMQ/Redis consumer is required —
 * this calls `runCrawl` directly, the same function the worker's `Worker`
 * processor delegates to.
 *
 * Usage:
 *   pnpm smoke:crawl
 *
 * Requires: `docker compose up -d` (Postgres reachable via DATABASE_URL).
 * Exits non-zero on any assertion failure so it's CI-friendly.
 */
import "dotenv/config";
import { and, eq } from "drizzle-orm";
import { agents, chunks, documents, jobs, sources, tenants } from "@groundfaq/db";
import { client, db } from "../apps/worker/src/db";
import { connection as redisConnection, embedQueue } from "../apps/worker/src/queues";
import { runCrawl } from "../apps/worker/src/jobs/crawl";

const FIXTURE_ORIGIN = "https://fixture.groundfaq.test";
const START_URL = `${FIXTURE_ORIGIN}/`;

const FIXTURE_PAGES: Record<string, string> = {
  [`${FIXTURE_ORIGIN}/`]: `<html><head><title>Acme Home</title></head><body>
    <header><nav><a href="/pricing">Pricing</a></nav></header>
    <main>
      <h1>Welcome to Acme</h1>
      <p>Acme ships premium widgets nationwide with a two business day turnaround and a
      thirty day money back guarantee on every order.</p>
      <a href="/faq">Frequently asked questions</a>
      <a href="/pricing">Pricing</a>
      <a href="https://external.example.com/ignored">External link</a>
      <a href="/brochure.pdf">Brochure PDF</a>
    </main>
    <footer>Copyright Acme</footer>
  </body></html>`,
  [`${FIXTURE_ORIGIN}/faq`]: `<html><head><title>Acme FAQ</title></head><body><main>
    <h1>Frequently Asked Questions</h1>
    <p>Question: how long does shipping take? Answer: most orders arrive within two
    business days via our courier network, with tracking emailed at dispatch.</p>
  </main></body></html>`,
  [`${FIXTURE_ORIGIN}/pricing`]: `<html><head><title>Acme Pricing</title></head><body><main>
    <h1>Pricing</h1>
    <p>Widgets start at nineteen dollars and scale with bundle size. Enterprise
    contracts include a dedicated support line and volume discounts.</p>
  </main></body></html>`,
};

function installFetchMock() {
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === "string" ? input : input.toString();
    const html = FIXTURE_PAGES[url];
    if (!html) {
      return new Response("not found", { status: 404 });
    }
    return new Response(html, { status: 200, headers: { "content-type": "text/html" } });
  }) as typeof fetch;

  return () => {
    globalThis.fetch = realFetch;
  };
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function main() {
  await client`select 1`.catch((err) => {
    throw new Error(
      `Cannot reach Postgres via DATABASE_URL (${process.env.DATABASE_URL ?? "default"}). Run \`docker compose up -d\` first.\n${err}`
    );
  });

  const [tenant] = await db
    .insert(tenants)
    .values({ name: `smoke-crawl ${Date.now()}` })
    .returning();
  const [agent] = await db
    .insert(agents)
    .values({
      tenantId: tenant.id,
      name: "Smoke Test Agent",
      widgetKey: `wk_smoke_${Date.now()}`,
    })
    .returning();
  const [source] = await db
    .insert(sources)
    .values({ tenantId: tenant.id, agentId: agent.id, type: "url", url: START_URL, status: "pending" })
    .returning();
  const [job] = await db
    .insert(jobs)
    .values({
      tenantId: tenant.id,
      agentId: agent.id,
      type: "crawl",
      status: "pending",
      payload: { sourceId: source.id, url: START_URL },
    })
    .returning();

  const restoreFetch = installFetchMock();
  try {
    console.log(`Running crawl against fixture site (${START_URL})...`);
    const result = await runCrawl({
      jobId: job.id,
      sourceId: source.id,
      agentId: agent.id,
      tenantId: tenant.id,
      url: START_URL,
    });
    console.log("Crawl result:", result);

    assert(result.pagesCrawled === 3, `expected 3 pages crawled, got ${result.pagesCrawled}`);
    assert(result.documentsIngested === 3, `expected 3 documents ingested, got ${result.documentsIngested}`);

    const ingestedDocuments = await db.select().from(documents).where(eq(documents.sourceId, source.id));
    assert(ingestedDocuments.length === 3, `expected 3 document rows, found ${ingestedDocuments.length}`);

    const ingestedChunks = await db.select().from(chunks).where(eq(chunks.sourceId, source.id));
    assert(ingestedChunks.length > 0, "expected at least one chunk row");
    assert(
      ingestedChunks.every((chunk) => chunk.fts !== null),
      "expected every chunk to have an fts (tsvector) value populated"
    );

    const [sourceRow] = await db.select().from(sources).where(eq(sources.id, source.id));
    // Anything other than "pending" proves the crawl actually ran. We don't
    // assert a single terminal status here because a *separately running*
    // `pnpm dev:worker` process (sharing the same Redis) may race this
    // script to consume the embed jobs enqueued below and flip the source
    // to "error" if OPENAI_API_KEY isn't set — that's expected/correct
    // embed-worker behavior, not a crawl failure, so it shouldn't fail this
    // crawl-focused smoke test.
    assert(sourceRow.status !== "pending", `expected source status to have advanced, got ${sourceRow.status}`);

    const [jobRow] = await db.select().from(jobs).where(eq(jobs.id, job.id));
    assert(jobRow.status === "completed", `expected crawl job to complete, got ${jobRow.status}`);

    const embedJobs = await db
      .select()
      .from(jobs)
      .where(and(eq(jobs.tenantId, tenant.id), eq(jobs.type, "embed")));
    console.log(
      `Ingested ${ingestedDocuments.length} documents / ${ingestedChunks.length} chunks; ` +
        `${embedJobs.length} embed job(s) enqueued (not run — set OPENAI_API_KEY and start ` +
        `\`pnpm dev:worker\` to actually embed them).`
    );

    console.log("\n✅ smoke-crawl passed");
  } finally {
    restoreFetch();
    await db.delete(tenants).where(eq(tenants.id, tenant.id)); // cascades sources/documents/chunks/jobs
  }
}

main()
  .catch((err) => {
    console.error("\n❌ smoke-crawl failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await embedQueue.close();
    await redisConnection.quit();
    await client.end({ timeout: 1 });
  });
