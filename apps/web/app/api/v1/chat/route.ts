import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { agents, conversations, messages } from "@groundfaq/db";
import { isStrictMode, isCitationMode } from "@groundfaq/answer-engine";
import { db } from "@/lib/db";
import { createLlmProvider } from "@/lib/llm/provider";
import { hybridSearch } from "@/lib/rag/hybrid-search";
import { generateAnswer } from "@/lib/rag/answer";
import { detectMessageLocale, inferLocaleFromTexts, type MessageLocale } from "@/lib/rag/locale";
import { recordKnowledgeGap } from "@/lib/rag/knowledge-gaps";
import { alertNewKnowledgeGap } from "@/lib/notify/gap-alerts";
import { checkRateLimit } from "@/lib/rate-limit";
import { corsPreflight, withCors } from "@/lib/cors";
import {
  getTenantPlan,
  isOverMessageLimit,
  recordMessageUsage,
} from "@/lib/usage";
import { getMessageLimit } from "@/lib/plans";

const MAX_MESSAGE_LENGTH = 4000;

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

const chatRequestSchema = z.object({
  widgetKey: z.string().trim().min(1, "widget_key_required"),
  message: z.string().trim().min(1, "message_required").max(MAX_MESSAGE_LENGTH, "message_too_long"),
  conversationId: z.string().uuid().optional(),
});

export function OPTIONS() {
  return corsPreflight();
}

/**
 * Public widget endpoint — no auth beyond `widgetKey` (which is effectively
 * a per-agent public API key). Never trust `tenantId`/`agentId` from the
 * request body; every downstream query is scoped by the agent resolved
 * server-side from `widgetKey`.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return withCors(
      NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "invalid_request" },
        { status: 400 }
      )
    );
  }
  const { widgetKey, message, conversationId } = parsed.data;

  const rateLimitKey = `${widgetKey}:${getClientIp(request)}`;
  const rateLimit = checkRateLimit(rateLimitKey);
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

  if (await isOverMessageLimit(agent.tenantId)) {
    const plan = await getTenantPlan(agent.tenantId);
    const limit = getMessageLimit(plan);
    return withCors(
      NextResponse.json(
        {
          error: "usage_limit_exceeded",
          message:
            limit === null
              ? "Message limit reached. Upgrade to continue."
              : `Plan limit of ${limit} messages per month reached. Upgrade to continue.`,
        },
        { status: 429 }
      )
    );
  }

  let conversation;
  if (conversationId) {
    const [existing] = await db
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
    if (!existing) {
      return withCors(NextResponse.json({ error: "conversation_not_found" }, { status: 404 }));
    }
    conversation = existing;
  } else {
    [conversation] = await db
      .insert(conversations)
      .values({ tenantId: agent.tenantId, agentId: agent.id })
      .returning();
  }

  await db.insert(messages).values({
    conversationId: conversation.id,
    tenantId: agent.tenantId,
    role: "user",
    content: message,
  });

  const strictMode = isStrictMode(agent.strictMode) ? agent.strictMode : "balanced";
  const provider = createLlmProvider();
  const languages = (agent.languages ?? ["en"]).filter(
    (l): l is MessageLocale => l === "en"
  );
  const inferred = inferLocaleFromTexts([
    agent.welcomeMessage,
    ...(agent.suggestedQuestions ?? []),
  ]);
  const detected = detectMessageLocale(message, inferred);
  const defaultLocale: MessageLocale =
    languages.includes(detected) ? detected : (languages[0] ?? inferred);

  let result;
  try {
    result = await generateAnswer({
      message,
      strictMode,
      provider,
      smallTalkEnabled: agent.smallTalkEnabled,
      suggestedQuestions: agent.suggestedQuestions,
      citationMode: isCitationMode(agent.citationMode) ? agent.citationMode : "inline_collapsed",
      leadFormEnabled: agent.leadFormEnabled,
      defaultLocale,
      retrieve: (query) =>
        hybridSearch({ tenantId: agent.tenantId, agentId: agent.id, query, provider }),
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    console.error(`[chat] answer generation failed for agent ${agent.id}: ${reason}`);
    return withCors(NextResponse.json({ error: "answer_unavailable" }, { status: 503 }));
  }

  await db.insert(messages).values({
    conversationId: conversation.id,
    tenantId: agent.tenantId,
    role: "assistant",
    content: result.answer,
    status: result.status,
    citations: result.citations,
  });

  await recordMessageUsage(agent.tenantId, agent.id);

  await db
    .update(conversations)
    .set({ updatedAt: new Date() })
    .where(eq(conversations.id, conversation.id));

  if (result.status === "unknown") {
    const gap = await recordKnowledgeGap({
      tenantId: agent.tenantId,
      agentId: agent.id,
      message,
    });
    if (gap?.isNew) {
      void alertNewKnowledgeGap({ tenantId: agent.tenantId, question: message });
    }
  }

  return withCors(
    NextResponse.json({
      conversationId: conversation.id,
      status: result.status,
      answer: result.answer,
      citations: result.citations,
      leadForm: result.leadForm,
      suggestedQuestions: result.suggestedQuestions ?? [],
    })
  );
}
