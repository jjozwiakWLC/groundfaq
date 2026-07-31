export const PLAN_IDS = ["free", "starter", "growth"] as const;
export type PlanId = (typeof PLAN_IDS)[number];
export type PaidPlanId = Exclude<PlanId, "free">;

/** Monthly message caps; `null` = unlimited. */
export const PLAN_MESSAGE_LIMITS: Record<PlanId, number | null> = {
  free: 50,
  starter: 5_000,
  growth: null,
};

/** Max URL sources per agent (cost + product control). */
export const PLAN_MAX_URL_SOURCES: Record<PlanId, number> = {
  free: 1,
  starter: 5,
  growth: 50,
};

/** Max file sources (pdf/docx/txt) per agent. */
export const PLAN_MAX_FILE_SOURCES: Record<PlanId, number> = {
  free: 1,
  starter: 5,
  growth: 50,
};

/** Max HTML pages fetched per crawl job. */
export const PLAN_MAX_PAGES_PER_CRAWL: Record<PlanId, number> = {
  free: 25,
  starter: 100,
  growth: 500,
};

export const PLAN_PRICES_USD_CENTS: Record<PaidPlanId, number> = {
  starter: 4900,
  growth: 14900,
};

export const PLAN_PRODUCT_NAMES: Record<PaidPlanId, string> = {
  starter: "GroundFAQ Starter",
  growth: "GroundFAQ Growth",
};

export function isPlanId(value: string): value is PlanId {
  return (PLAN_IDS as readonly string[]).includes(value);
}

export function isPaidPlanId(value: string): value is PaidPlanId {
  return value === "starter" || value === "growth";
}

export function normalizePlan(value: string | null | undefined): PlanId {
  if (value && isPlanId(value)) return value;
  return "free";
}

/** Returns monthly cap, or `null` when unlimited. */
export function getMessageLimit(plan: PlanId): number | null {
  return PLAN_MESSAGE_LIMITS[plan];
}

export function getMaxUrlSources(plan: PlanId): number {
  return PLAN_MAX_URL_SOURCES[plan];
}

export function getMaxFileSources(plan: PlanId): number {
  return PLAN_MAX_FILE_SOURCES[plan];
}

export function getMaxPagesPerCrawl(plan: PlanId): number {
  return PLAN_MAX_PAGES_PER_CRAWL[plan];
}
