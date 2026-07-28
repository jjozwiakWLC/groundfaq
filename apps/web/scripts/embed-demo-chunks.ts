/**
 * Embeds demo FAQ chunks that were seeded without embeddings.
 * Usage: pnpm exec tsx apps/web/scripts/embed-demo-chunks.ts
 */
import "dotenv/config";
import { and, eq, isNull, sql } from "drizzle-orm";
import { agents, chunks } from "@groundfaq/db";
import { client, db } from "../lib/db";
import { createLlmProvider } from "../lib/llm/provider";
import { DEMO_WIDGET_KEY } from "./demo-constants";

async function main() {
  const [agent] = await db
    .select()
    .from(agents)
    .where(eq(agents.widgetKey, DEMO_WIDGET_KEY))
    .limit(1);
  if (!agent) {
    throw new Error(`Demo agent ${DEMO_WIDGET_KEY} not found. Run pnpm seed:demo first.`);
  }

  const rows = await db
    .select({ id: chunks.id, content: chunks.content })
    .from(chunks)
    .where(and(eq(chunks.agentId, agent.id), isNull(chunks.embedding)));

  if (rows.length === 0) {
    console.log("All demo chunks already have embeddings.");
    return;
  }

  console.log(`Embedding ${rows.length} demo chunks…`);
  const provider = createLlmProvider();
  const vectors = await provider.embed(rows.map((r) => r.content));

  for (let i = 0; i < rows.length; i++) {
    const vectorLiteral = `[${vectors[i]!.join(",")}]`;
    await db.execute(
      sql`update chunks set embedding = ${vectorLiteral}::vector, updated_at = now() where id = ${rows[i]!.id}`
    );
  }

  console.log(`✅ Embedded ${rows.length} demo chunks.`);
}

main()
  .catch((err) => {
    console.error("❌ embed-demo-chunks failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.end({ timeout: 1 });
  });
