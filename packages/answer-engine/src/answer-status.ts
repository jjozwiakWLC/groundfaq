export type AnswerStatus = "confirmed" | "partial" | "unknown";
export type StrictMode = "loose" | "balanced" | "strict" | "quotes_only";

export const ANSWER_STATUSES: readonly AnswerStatus[] = ["confirmed", "partial", "unknown"];
export const STRICT_MODES: readonly StrictMode[] = [
  "loose",
  "balanced",
  "strict",
  "quotes_only",
];

export function isAnswerStatus(value: string): value is AnswerStatus {
  return (ANSWER_STATUSES as readonly string[]).includes(value);
}

export function isStrictMode(value: string): value is StrictMode {
  return (STRICT_MODES as readonly string[]).includes(value);
}
