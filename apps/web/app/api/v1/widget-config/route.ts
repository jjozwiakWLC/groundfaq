import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { agents } from "@groundfaq/db";
import { db } from "@/lib/db";
import { corsPreflight, withCors } from "@/lib/cors";

export function OPTIONS() {
  return corsPreflight();
}

/**
 * Public appearance/behavior config for the embeddable widget.
 * No secrets — resolved only by widgetKey.
 */
export async function GET(request: Request) {
  const widgetKey = new URL(request.url).searchParams.get("widgetKey")?.trim();
  if (!widgetKey) {
    return withCors(NextResponse.json({ error: "widget_key_required" }, { status: 400 }));
  }

  const [agent] = await db.select().from(agents).where(eq(agents.widgetKey, widgetKey)).limit(1);
  if (!agent) {
    return withCors(NextResponse.json({ error: "agent_not_found" }, { status: 404 }));
  }

  return withCors(
    NextResponse.json({
      displayName: agent.displayName || agent.name,
      brandColor: agent.brandColor ?? "#0F766E",
      logoUrl: agent.logoUrl,
      widgetPosition: agent.widgetPosition || "bottom-right",
      headerSubtitle: agent.headerSubtitle,
      citationMode: agent.citationMode,
      smallTalkEnabled: agent.smallTalkEnabled,
      suggestedQuestions: agent.suggestedQuestions ?? [],
      welcomeMessage: agent.welcomeMessage,
      leadFormEnabled: agent.leadFormEnabled,
      languages: agent.languages ?? ["en"],
    })
  );
}
