import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { agents, conversations, leads, memberships, users } from "@groundfaq/db";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { corsPreflight, withCors } from "@/lib/cors";
import { sendLeadNotification } from "@/lib/email/send";
import { appDashboardUrl } from "@/lib/notify/owner";

const leadRequestSchema = z.object({
  widgetKey: z.string().trim().min(1, "widget_key_required"),
  conversationId: z.string().uuid("conversation_id_invalid"),
  email: z.union([z.string().trim().email("email_invalid"), z.literal("")]).optional(),
  phone: z.string().trim().optional(),
  note: z.string().trim().optional(),
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function OPTIONS() {
  return corsPreflight();
}

/**
 * Public widget endpoint — resolves agent by widgetKey and stores a lead.
 * Never trust tenantId/agentId from the request body.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = leadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return withCors(
      NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "invalid_request" },
        { status: 400 }
      )
    );
  }

  const { widgetKey, conversationId, email, phone, note } = parsed.data;

  const rateLimit = checkRateLimit(`leads:${widgetKey}:${getClientIp(request)}`, 20, 60_000);
  if (!rateLimit.allowed) {
    return withCors(
      NextResponse.json(
        { error: "rate_limit_exceeded", retryAfterSec: rateLimit.retryAfterSec },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSec) } }
      )
    );
  }

  const [agent] = await db.select().from(agents).where(eq(agents.widgetKey, widgetKey)).limit(1);
  if (!agent) {
    return withCors(NextResponse.json({ error: "agent_not_found" }, { status: 404 }));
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
    return withCors(NextResponse.json({ error: "conversation_not_found" }, { status: 404 }));
  }

  const summary = note?.trim() || "Lead from widget";
  const leadEmail = email?.trim() || null;
  const leadPhone = phone?.trim() || null;
  const leadNote = note?.trim() || null;

  const [lead] = await db
    .insert(leads)
    .values({
      tenantId: agent.tenantId,
      agentId: agent.id,
      conversationId: conversation.id,
      email: leadEmail,
      phone: leadPhone,
      note: leadNote,
      summary,
    })
    .returning({ id: leads.id });

  try {
    const [owner] = await db
      .select({ email: users.email })
      .from(memberships)
      .innerJoin(users, eq(users.id, memberships.userId))
      .where(eq(memberships.tenantId, agent.tenantId))
      .limit(1);

    if (owner?.email) {
      await sendLeadNotification({
        to: owner.email,
        summary,
        email: leadEmail,
        phone: leadPhone,
        note: leadNote,
        leadsUrl: appDashboardUrl("/dashboard/leads"),
      });
    }
  } catch (error) {
    console.error("[leads] notify failed", error);
  }

  return withCors(NextResponse.json({ id: lead.id }));
}
