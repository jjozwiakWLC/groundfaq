import { isStrictMode, type AnswerStatus, type StrictMode } from "./answer-status";

export type SufficiencyReason =
  | "no_evidence"
  | "insufficient_evidence"
  | "partial_evidence"
  | "sufficient_evidence";

export type SufficiencyResult = {
  status: AnswerStatus;
  reason: SufficiencyReason;
  topScore?: number;
};

export type AssessSufficiencyInput = {
  chunkScores: number[];
  strictMode: StrictMode;
};

const THRESHOLDS: Record<StrictMode, { confirmed: number; partial: number }> = {
  strict: { confirmed: 0.75, partial: 0.55 },
  quotes_only: { confirmed: 0.75, partial: 0.55 },
  balanced: { confirmed: 0.65, partial: 0.45 },
  loose: { confirmed: 0.55, partial: 0.35 },
};

export function assessSufficiency(input: AssessSufficiencyInput): SufficiencyResult {
  const { chunkScores, strictMode } = input;
  if (!isStrictMode(strictMode)) {
    return { status: "unknown", reason: "insufficient_evidence" };
  }
  if (chunkScores.length === 0) {
    return { status: "unknown", reason: "no_evidence" };
  }

  const topScore = Math.max(...chunkScores);
  const { confirmed, partial } = THRESHOLDS[strictMode];

  if (topScore >= confirmed) {
    return { status: "confirmed", reason: "sufficient_evidence", topScore };
  }
  if (topScore >= partial) {
    return { status: "partial", reason: "partial_evidence", topScore };
  }
  return { status: "unknown", reason: "insufficient_evidence", topScore };
}
