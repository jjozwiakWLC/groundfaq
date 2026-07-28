import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { agents, conversations, leads } from "@groundfaq/db";
import { db } from "@/lib/db";

const leadRequestSchema = z.object({
  widgetKey: z.string().trim().min(1, "widget_key_required"),
  conversationId: z.string().uuid("conversation_id_invalid"),
  email: z.union([z.string().trim().email("email_invalid"), z.literal("")]).optional(),
  phone: z.string().trim().optional(),
  note: z.string().trim().optional(),
});

/**
 * Public widget endpoint — resolves agent by widgetKey and stores a lead.
 * Never trust tenantId/agentId from the request body.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = leadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "invalid_request" },
      { status: 400 }
    );
  }

  const { widgetKey, conversationId, email, phone, note } = parsed.data;

  const [agent] = await db.select().from(agents).where(eq(agents.widgetKey, widgetKey)).limit(1);
  if (!agent) {
    return NextResponse.json({ error: "agent_not_found" }, { status: 404 });
  }

  const [conversation] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.id, conversationId),
        eq(conversations.tenantId, agent.tenantId),
        eq(conversations.agentId, agent.id)
      )
    )
    .limit(1);

  if (!conversation) {
    return NextResponse.json({ error: "conversation_not_found" }, { status: 404 });
  }

  const summary = note?.trim() || "Lead from widget";

  const [lead] = await db
    .insert(leads)
    .values({
      tenantId: agent.tenantId,
      agentId: agent.id,
      conversationId: conversation.id,
      email: email?.trim() || null,
      phone: phone?.trim() || null,
      note: note?.trim() || null,
      summary,
    })
    .returning({ id: leads.id });

  return NextResponse.json({ id: lead.id });
}
