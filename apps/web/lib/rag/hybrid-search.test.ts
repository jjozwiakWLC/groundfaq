import { afterAll, describe, expect, it, vi } from "vitest";
import { inArray } from "drizzle-orm";
import { agents, chunks, documents, sources, tenants } from "@groundfaq/db";
import { client, db } from "../db";
import { hybridSearch } from "./hybrid-search";

// SQL smoke test against the real docker-compose Postgres (see
// `apps/web/lib/tenancy.test.ts` for the same reachability-skip pattern).
// Embeddings are one-hot fixture vectors (not real OpenAI output) so cosine
// distance is deterministic without a network call; `provider.embed` is
// mocked to return the matching one-hot vector per query. This exercises
// the actual pgvector `<=>` query, the `to_tsvector`/`plainto_tsquery` FTS
// query (including the fallback for chunks with a null `fts` column), and
// tenant/agent scoping — the parts that can't be verified by the mocked
// `answer.test.ts` unit tests.

const DIMENSIONS = 1536;
function oneHot(index: number): number[] {
  const v = new Array(DIMENSIONS).fill(0);
  v[index] = 1;
  return v;
}

const createdTenantIds: string[] = [];

async function isDatabaseReachable() {
  try {
    await client`select 1`;
    return true;
  } catch {
    return false;
  }
}

afterAll(async () => {
  if (createdTenantIds.length > 0) {
    // `tenants` cascades to agents/sources/documents/chunks.
    await db.delete(tenants).where(inArray(tenants.id, createdTenantIds));
  }
  await client.end({ timeout: 1 });
});

async function seedFixtureKb() {
  const [tenant] = await db.insert(tenants).values({ name: `Hybrid Search Tenant ${Date.now()}` }).returning();
  const [agent] = await db
    .insert(agents)
    .values({ tenantId: tenant.id, name: "Sparkle Clean Co.", widgetKey: `wk_hybrid_${Date.now()}` })
    .returning();
  const [source] = await db
    .insert(sources)
    .values({ tenantId: tenant.id, agentId: agent.id, type: "url", url: "https://sparkleclean.example", status: "ready" })
    .returning();
  const [document] = await db
    .insert(documents)
    .values({
      tenantId: tenant.id,
      agentId: agent.id,
      sourceId: source.id,
      title: "Sparkle Clean Co. FAQ",
      contentHash: `hash-${Date.now()}`,
      language: "en",
    })
    .returning();

  const [returnPolicyChunk] = await db
    .insert(chunks)
    .values({
      tenantId: tenant.id,
      agentId: agent.id,
      sourceId: source.id,
      documentId: document.id,
      content:
        "Sparkle Clean Co. offers a 14 day return window on all unused supply purchases. Refunds are issued within 5 business days.",
      contentHash: "hash-return",
      locator: "offset:0-120",
      language: "en",
      embedding: oneHot(0),
    })
    .returning();

  const [hoursChunk] = await db
    .insert(chunks)
    .values({
      tenantId: tenant.id,
      agentId: agent.id,
      sourceId: source.id,
      documentId: document.id,
      content: "Our team is available Monday to Friday, 8am to 6pm.",
      contentHash: "hash-hours",
      locator: "offset:120-180",
      language: "en",
      embedding: oneHot(1),
    })
    .returning();

  // Not yet embedded (simulates a chunk mid-pipeline) *and* its `fts`
  // column is left null on purpose, to exercise the
  // `coalesce(fts, to_tsvector(...))` fallback in the FTS branch.
  const [shippingChunk] = await db
    .insert(chunks)
    .values({
      tenantId: tenant.id,
      agentId: agent.id,
      sourceId: source.id,
      documentId: document.id,
      content: "We ship orders within 2 business days via standard courier.",
      contentHash: "hash-shipping",
      locator: "offset:180-240",
      language: "en",
    })
    .returning();

  // Populate `fts` for the embedded chunks the way the worker does, but
  // deliberately skip `shippingChunk` (see comment above).
  await client`
    update chunks set fts = to_tsvector('english', content)
    where id in (${returnPolicyChunk.id}, ${hoursChunk.id})
  `;

  return { tenant, agent, source, document, returnPolicyChunk, hoursChunk, shippingChunk };
}

describe("hybridSearch", () => {
  it("ranks the semantically closest chunk first via pgvector cosine distance", async (ctx) => {
    if (!(await isDatabaseReachable())) {
      ctx.skip();
      return;
    }

    const { tenant, agent, returnPolicyChunk } = await seedFixtureKb();
    createdTenantIds.push(tenant.id);

    const provider = { embed: vi.fn(async () => [oneHot(0)]) };

    const results = await hybridSearch({
      tenantId: tenant.id,
      agentId: agent.id,
      query: "What is the return window?",
      provider,
    });

    expect(provider.embed).toHaveBeenCalledWith(["What is the return window?"]);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe(returnPolicyChunk.id);
    expect(results[0].vectorScore).toBeCloseTo(1, 5);
    // "return"/"window" both appear in the chunk, so FTS should also match it.
    expect(results[0].ftsScore ?? 0).toBeGreaterThan(0);
  });

  it("falls back to to_tsvector(content) for chunks with a null fts column", async (ctx) => {
    if (!(await isDatabaseReachable())) {
      ctx.skip();
      return;
    }

    const { tenant, agent, shippingChunk } = await seedFixtureKb();
    createdTenantIds.push(tenant.id);

    // Orthogonal to every stored embedding, and shippingChunk has no
    // embedding at all, so only the FTS branch can surface it.
    const provider = { embed: vi.fn(async () => [oneHot(500)]) };

    const results = await hybridSearch({
      tenantId: tenant.id,
      agentId: agent.id,
      // `plainto_tsquery` ANDs terms together, so every word here must
      // actually appear (post-stemming) in `shippingChunk`'s content.
      query: "Do you ship orders?",
      provider,
    });

    const match = results.find((r) => r.id === shippingChunk.id);
    expect(match).toBeDefined();
    expect(match?.vectorScore).toBeNull();
    expect(match?.ftsScore ?? 0).toBeGreaterThan(0);
    // FTS-only chunks use full FTS rank (not 0.4×) so demo/seed can pass thresholds.
    expect(match?.score).toBe(match?.ftsScore);
  });

  it("never returns chunks from a different tenant/agent", async (ctx) => {
    if (!(await isDatabaseReachable())) {
      ctx.skip();
      return;
    }

    const { tenant: tenantA, agent: agentA } = await seedFixtureKb();
    const { tenant: tenantB, returnPolicyChunk: chunkB } = await seedFixtureKb();
    createdTenantIds.push(tenantA.id, tenantB.id);

    const provider = { embed: vi.fn(async () => [oneHot(0)]) };

    const results = await hybridSearch({
      tenantId: tenantA.id,
      agentId: agentA.id,
      query: "What is the return window?",
      provider,
    });

    expect(results.some((r) => r.id === chunkB.id)).toBe(false);
  });

  it("omits a chunk entirely when it has no embedding and no FTS match", async (ctx) => {
    if (!(await isDatabaseReachable())) {
      ctx.skip();
      return;
    }

    const { tenant, agent, shippingChunk } = await seedFixtureKb();
    createdTenantIds.push(tenant.id);

    // shippingChunk has no embedding (excluded from the vector branch) and
    // shares no terms with this query (excluded from the FTS branch), so it
    // should never surface as a candidate at all.
    const provider = { embed: vi.fn(async () => [oneHot(999)]) };
    const results = await hybridSearch({
      tenantId: tenant.id,
      agentId: agent.id,
      query: "Do you sell birthday cakes?",
      provider,
    });

    expect(results.some((r) => r.id === shippingChunk.id)).toBe(false);
  });
});
