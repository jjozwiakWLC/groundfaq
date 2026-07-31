/**
 * Seeds a public demo tenant with FAQ chunks + a dashboard login user.
 *
 * Usage:
 *   pnpm seed:demo
 *
 * Requires Postgres via DATABASE_URL (see apps/web/.env.local).
 *
 * App login (not Payload /admin):
 *   demo@groundfaq.app / demo-password
 */
import "dotenv/config";
import { createHash } from "node:crypto";
import { hash } from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { agents, chunks, documents, memberships, sources, tenants, users } from "@groundfaq/db";
import { client, db } from "../lib/db";
import {
  DEMO_AGENT_NAME,
  DEMO_SUGGESTED_QUESTIONS,
  DEMO_TENANT_NAME,
  DEMO_USER_EMAIL,
  DEMO_USER_PASSWORD,
  DEMO_WIDGET_KEY,
} from "./demo-constants";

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

async function ensureDemoUser(tenantId: string) {
  const passwordHash = await hash(DEMO_USER_PASSWORD, 10);
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, DEMO_USER_EMAIL))
    .limit(1);

  let userId = existing?.id;
  if (!userId) {
    const [created] = await db
      .insert(users)
      .values({
        email: DEMO_USER_EMAIL,
        name: "Demo Owner",
        passwordHash,
      })
      .returning();
    userId = created.id;
  } else {
    await db
      .update(users)
      .set({ passwordHash, name: existing.name ?? "Demo Owner" })
      .where(eq(users.id, userId));
  }

  const [membership] = await db
    .select()
    .from(memberships)
    .where(eq(memberships.userId, userId))
    .limit(1);

  if (!membership) {
    await db.insert(memberships).values({
      tenantId,
      userId,
      role: "owner",
    });
  } else if (membership.tenantId !== tenantId) {
    // Keep existing membership; demo user should own the demo tenant when freshly created.
  }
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
    await db
      .update(agents)
      .set({
        smallTalkEnabled: true,
        suggestedQuestions: DEMO_SUGGESTED_QUESTIONS,
        citationMode: "inline_collapsed",
        displayName: "Acme FAQ",
        headerSubtitle: "Odpowiedzi ze źródeł",
        welcomeMessage:
          "Hej! Zapytaj o wysyłkę, zwroty, cennik albo godziny wsparcia — odpowiem z FAQ Acme, z cytatem. Jak nie wiem, zbieram kontakt zamiast zgadywać.",
        leadFormEnabled: true,
        widgetPosition: "bottom-right",
      })
      .where(eq(agents.id, existingAgent.id));
    // Public demo must not die on Free 50/mo during ads traffic / QA.
    await db
      .update(tenants)
      .set({ plan: "growth" })
      .where(eq(tenants.id, existingAgent.tenantId));
    await ensureDemoUser(existingAgent.tenantId);
    console.log(`Demo tenant already seeded (widget key: ${DEMO_WIDGET_KEY}).`);
    console.log(`✅ Ensured small-talk + app login: ${DEMO_USER_EMAIL} / ${DEMO_USER_PASSWORD}`);
    console.log(`   Payload CMS is separate: http://localhost:3332/admin`);
    return;
  }

  await db.transaction(async (tx) => {
    const [tenant] = await tx
      .insert(tenants)
      .values({ name: DEMO_TENANT_NAME, plan: "growth" })
      .returning();
    const [agent] = await tx
      .insert(agents)
      .values({
        tenantId: tenant.id,
        name: DEMO_AGENT_NAME,
        widgetKey: DEMO_WIDGET_KEY,
        strictMode: "balanced",
        brandColor: "#0F766E",
        smallTalkEnabled: true,
        suggestedQuestions: DEMO_SUGGESTED_QUESTIONS,
        citationMode: "inline_collapsed",
        displayName: "Acme FAQ",
        headerSubtitle: "Odpowiedzi ze źródeł",
        welcomeMessage:
          "Hej! Zapytaj o wysyłkę, zwroty, cennik albo godziny wsparcia — odpowiem z FAQ Acme, z cytatem. Jak nie wiem, zbieram kontakt zamiast zgadywać.",
        leadFormEnabled: true,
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

  const [agent] = await db
    .select()
    .from(agents)
    .where(eq(agents.widgetKey, DEMO_WIDGET_KEY))
    .limit(1);
  if (!agent) throw new Error("Demo agent missing after seed");
  await ensureDemoUser(agent.tenantId);

  console.log(`✅ Demo tenant seeded with widget key: ${DEMO_WIDGET_KEY}`);
  console.log(`   App login: ${DEMO_USER_EMAIL} / ${DEMO_USER_PASSWORD}`);
  console.log(`   Payload CMS: http://localhost:3332/admin (admin@groundfaq.local)`);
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
