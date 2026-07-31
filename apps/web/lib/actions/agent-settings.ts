"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { CITATION_MODES } from "@groundfaq/answer-engine";
import { agents } from "@groundfaq/db";
import { db } from "@/lib/db";
import { getDashboardContext } from "@/lib/dashboard-context";
import { requireMembership } from "@/lib/tenancy";

const STRICT_MODES = ["loose", "balanced", "strict", "quotes_only"] as const;
const WIDGET_POSITIONS = ["bottom-right", "bottom-left"] as const;
const LANGS = ["en"] as const;

const settingsSchema = z.object({
  strictMode: z.enum(STRICT_MODES),
  brandColor: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "invalid_color"),
  smallTalkEnabled: z.boolean(),
  suggestedQuestions: z.array(z.string().trim().min(1).max(200)).max(5),
  citationMode: z.enum(CITATION_MODES),
  displayName: z.string().trim().max(80).optional(),
  logoUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .refine((v) => !v || /^https?:\/\//i.test(v), "invalid_logo"),
  widgetPosition: z.enum(WIDGET_POSITIONS),
  headerSubtitle: z.string().trim().max(120).optional(),
  welcomeMessage: z.string().trim().max(500).optional(),
  leadFormEnabled: z.boolean(),
  languages: z.array(z.enum(LANGS)).min(1),
  locale: z.string().min(2),
});

export type AgentSettingsState = { error?: string; success?: boolean } | undefined;

function parseSuggestedQuestions(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== "string") return [];
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 5);
}

function parseLanguages(formData: FormData): string[] {
  const values = formData.getAll("languages").map(String).filter(Boolean);
  return values.length ? values : ["en"];
}

export async function updateAgentSettings(
  _prevState: AgentSettingsState,
  formData: FormData
): Promise<AgentSettingsState> {
  const ctx = await getDashboardContext();
  if (!ctx) {
    return { error: "unauthorized" };
  }

  const logoRaw = String(formData.get("logoUrl") ?? "").trim();
  const displayRaw = String(formData.get("displayName") ?? "").trim();
  const subtitleRaw = String(formData.get("headerSubtitle") ?? "").trim();
  const welcomeRaw = String(formData.get("welcomeMessage") ?? "").trim();

  const parsed = settingsSchema.safeParse({
    strictMode: formData.get("strictMode"),
    brandColor: formData.get("brandColor"),
    smallTalkEnabled: formData.get("smallTalkEnabled") === "on",
    suggestedQuestions: parseSuggestedQuestions(formData.get("suggestedQuestions")),
    citationMode: formData.get("citationMode"),
    displayName: displayRaw || undefined,
    logoUrl: logoRaw || undefined,
    widgetPosition: formData.get("widgetPosition") || "bottom-right",
    headerSubtitle: subtitleRaw || undefined,
    welcomeMessage: welcomeRaw || undefined,
    leadFormEnabled: formData.get("leadFormEnabled") === "on",
    languages: parseLanguages(formData),
    locale: formData.get("locale"),
  });

  if (!parsed.success) {
    return { error: "invalid" };
  }

  const {
    strictMode,
    brandColor,
    smallTalkEnabled,
    suggestedQuestions,
    citationMode,
    displayName,
    logoUrl,
    widgetPosition,
    headerSubtitle,
    welcomeMessage,
    leadFormEnabled,
    languages,
    locale,
  } = parsed.data;

  try {
    await requireMembership(ctx.userId, ctx.tenantId);
  } catch {
    return { error: "forbidden" };
  }

  await db
    .update(agents)
    .set({
      strictMode,
      brandColor,
      smallTalkEnabled,
      suggestedQuestions,
      citationMode,
      displayName: displayName ?? null,
      logoUrl: logoUrl ?? null,
      widgetPosition,
      headerSubtitle: headerSubtitle ?? null,
      welcomeMessage: welcomeMessage ?? null,
      leadFormEnabled,
      languages,
    })
    .where(eq(agents.id, ctx.agentId));

  revalidatePath(`/${locale}/dashboard/settings`);
  return { success: true };
}
