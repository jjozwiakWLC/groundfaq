"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { knowledgeGaps } from "@groundfaq/db";
import { db } from "@/lib/db";
import { getDashboardContext } from "@/lib/dashboard-context";

export type ResolveGapResult = { ok: true } | { ok: false; error: string };

export async function resolveKnowledgeGap(gapId: string, locale = "en"): Promise<ResolveGapResult> {
  const ctx = await getDashboardContext();
  if (!ctx) {
    return { ok: false, error: "unauthorized" };
  }

  if (!gapId || typeof gapId !== "string") {
    return { ok: false, error: "invalid_id" };
  }

  const [updated] = await db
    .update(knowledgeGaps)
    .set({ resolvedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(knowledgeGaps.id, gapId),
        eq(knowledgeGaps.tenantId, ctx.tenantId),
        eq(knowledgeGaps.agentId, ctx.agentId),
        isNull(knowledgeGaps.resolvedAt)
      )
    )
    .returning({ id: knowledgeGaps.id });

  if (!updated) {
    return { ok: false, error: "not_found" };
  }

  revalidatePath(`/${locale}/dashboard/gaps`);
  return { ok: true };
}
