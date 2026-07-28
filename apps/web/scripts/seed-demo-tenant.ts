/**
 * Seeds a public demo tenant with FAQ chunks for the /demo page widget.
 *
 * Usage:
 *   pnpm seed:demo
 *
 * Requires Postgres via DATABASE_URL (see apps/web/.env.local).
 */
import "dotenv/config";
import { createHash } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { agents, chunks, documents, sources, tenants } from "@groundfaq/db";
import { client, db } from "../lib/db";
import { DEMO_AGENT_NAME, DEMO_TENANT_NAME, DEMO_WIDGET_KEY } from "./demo-constants";

const DEMO_SOURCE_URL = "https://demo.groundfaq.app/faq";

const FAQ_FIXTURES: { title: string; url: string; content: string; locator: string }[] = [
  {
    title: "Shipping & delivery",
    url: `${DEMO_SOURCE_URL}/shipping`,
    locator: "shipping",
    content:
      "Acme Field Services ships replacement parts within two business days across Poland. " +
      "Express courier delivery is available for an additional fee. Tracking is emailed when your order leaves our warehouse.",
  },
  {
    title: "Returns & warranty",
    url: `${DEMO_SOURCE_URL}/returns`,
    locator: "returns",
    content:
      "All Acme equipment carries a twelve month warranty covering manufacturing defects. " +
      "Returns are accepted within thirty days in original packaging. Contact support@acme-demo.test to start a return.",
  },
  {
    title: "Pricing & billing",
    url: `${DEMO_SOURCE_URL}/pricing`,
    locator: "pricing",
    content:
      "Standard service calls start at 199 PLN plus parts. Maintenance contracts begin at 499 PLN per month " +
      "and include two scheduled visits per year. Invoices are sent by email within five business days.",
  },
  {
    title: "Support hours",
    url: `${DEMO_SOURCE_URL}/support`,
    locator: "support",
    content:
      "Acme support is available Monday through Friday, 8:00–18:00 CET. Emergency line customers on Growth plans " +
      "can reach on-call engineers outside business hours.",
  },
];

function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

async function main() {
  await client`select 1`.catch((err) => {
    throw new Error(
      `Cannot reach Postgres via DATABASE_URL. Run \`docker compose up -d\` and set apps/web/.env.local first.\n${err}`
    );
  });

  const [existingAgent] = await db
    .select()
    .from(agents)
    .where(eq(agents.widgetKey, DEMO_WIDGET_KEY))
    .limit(1);

  if (existingAgent) {
    console.log(`Demo tenant already seeded (widget key: ${DEMO_WIDGET_KEY}).`);
    return;
  }

  await db.transaction(async (tx) => {
    const [tenant] = await tx.insert(tenants).values({ name: DEMO_TENANT_NAME }).returning();
    const [agent] = await tx
      .insert(agents)
      .values({
        tenantId: tenant.id,
        name: DEMO_AGENT_NAME,
        widgetKey: DEMO_WIDGET_KEY,
        strictMode: "balanced",
        brandColor: "#0F766E",
      })
      .returning();

    const [source] = await tx
      .insert(sources)
      .values({
        tenantId: tenant.id,
        agentId: agent.id,
        type: "url",
        url: DEMO_SOURCE_URL,
        status: "ready",
      })
      .returning();

    for (const fixture of FAQ_FIXTURES) {
      const contentHash = sha256Hex(fixture.content);
      const [document] = await tx
        .insert(documents)
        .values({
          tenantId: tenant.id,
          agentId: agent.id,
          sourceId: source.id,
          title: fixture.title,
          url: fixture.url,
          contentHash,
          language: "en",
        })
        .returning();

      await tx.insert(chunks).values({
        tenantId: tenant.id,
        agentId: agent.id,
        sourceId: source.id,
        documentId: document.id,
        content: fixture.content,
        contentHash: sha256Hex(fixture.content),
        locator: fixture.locator,
        language: "en",
      });
    }

    await tx.execute(
      sql`update chunks set fts = to_tsvector('english', content) where source_id = ${source.id}`
    );
  });

  console.log(`✅ Demo tenant seeded with widget key: ${DEMO_WIDGET_KEY}`);
  console.log(`   Visit /en/demo after starting the web app.`);
}

main()
  .catch((err) => {
    console.error("❌ seed-demo-tenant failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end({ timeout: 1 });
  });
