export type UsageLevel = "ok" | "warn" | "limit";

export function usagePercent(used: number, limit: number | null): number {
  if (limit === null || limit <= 0) return 0;
  return Math.min(100, Math.round((Math.max(0, used) / limit) * 100));
}

export function usageLevel(used: number, limit: number | null): UsageLevel {
  if (limit === null) return "ok";
  if (used >= limit) return "limit";
  if (used / limit >= 0.8) return "warn";
  return "ok";
}
