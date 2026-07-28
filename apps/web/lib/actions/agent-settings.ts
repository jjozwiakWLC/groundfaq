"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { agents } from "@groundfaq/db";
import { db } from "@/lib/db";
import { getDashboardContext } from "@/lib/dashboard-context";
import { requireMembership } from "@/lib/tenancy";

const STRICT_MODES = ["loose", "balanced", "strict", "quotes_only"] as const;

const settingsSchema = z.object({
  strictMode: z.enum(STRICT_MODES),
  brandColor: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "invalid_color"),
  locale: z.string().min(2),
});

export type AgentSettingsState = { error?: string; success?: boolean } | undefined;

export async function updateAgentSettings(
  _prevState: AgentSettingsState,
  formData: FormData
): Promise<AgentSettingsState> {
  const ctx = await getDashboardContext();
  if (!ctx) {
    return { error: "unauthorized" };
  }

  const parsed = settingsSchema.safeParse({
    strictMode: formData.get("strictMode"),
    brandColor: formData.get("brandColor"),
    locale: formData.get("locale"),
  });

  if (!parsed.success) {
    return { error: "invalid" };
  }

  const { strictMode, brandColor, locale } = parsed.data;

  try {
    await requireMembership(ctx.userId, ctx.tenantId);
  } catch {
    return { error: "forbidden" };
  }

  await db
    .update(agents)
    .set({ strictMode, brandColor })
    .where(eq(agents.id, ctx.agentId));

  revalidatePath(`/${locale}/dashboard/settings`);
  return { success: true };
}
