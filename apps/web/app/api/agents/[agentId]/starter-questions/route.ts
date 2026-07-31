import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { agents, documents } from "@groundfaq/db";
import { auth } from "@/lib/auth";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";
import { UNKNOWN_GUIDANCE_FALLBACK } from "@/lib/rag/answer";
import type { MessageLocale } from "@/lib/rag/locale";

type Params = { params: Promise<{ agentId: string }> };

function titleToQuestion(title: string, _locale: MessageLocale): string {
  const cleaned = title
    .replace(/\s*[-–|].*$/, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 72);
  if (!cleaned) {
    return "What services do you offer?";
  }
  return `Tell me about: ${cleaned}`;
}

/**
 * Starter chips for onboarding “Try it” — prefers configured questions,
 * then indexed page titles, then neutral locale fallbacks.
 */
export async function GET(_request: Request, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const ctx = await getDashboardContext();
  if (!ctx) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { agentId } = await params;
  if (agentId !== ctx.agentId) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const [agent] = await db
    .select({
      suggestedQuestions: agents.suggestedQuestions,
      languages: agents.languages,
    })
    .from(agents)
    .where(and(eq(agents.id, agentId), eq(agents.tenantId, ctx.tenantId)))
    .limit(1);

  if (!agent) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const configured = (agent.suggestedQuestions ?? [])
    .map((q) => q.trim())
    .filter(Boolean)
    .slice(0, 5);

  if (configured.length > 0) {
    return NextResponse.json({ questions: configured, source: "configured" });
  }

  const locale: MessageLocale = "en";

  const pages = await db
    .select({ title: documents.title, url: documents.url })
    .from(documents)
    .where(and(eq(documents.agentId, agentId), eq(documents.tenantId, ctx.tenantId)))
    .orderBy(asc(documents.url), asc(documents.title))
    .limit(12);

  const fromPages = pages
    .map((p) => titleToQuestion(p.title, locale))
    .filter((q, i, arr) => arr.indexOf(q) === i)
    .slice(0, 3);

  if (fromPages.length > 0) {
    return NextResponse.json({ questions: fromPages, source: "documents" });
  }

  return NextResponse.json({
    questions: UNKNOWN_GUIDANCE_FALLBACK[locale],
    source: "fallback",
  });
}
