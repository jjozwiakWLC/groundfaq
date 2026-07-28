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
  // Calibrated for OpenAI text-embedding-3-small cosine similarities
  // (strong topical matches often land ~0.3–0.6, not 0.7+).
  strict: { confirmed: 0.42, partial: 0.28 },
  quotes_only: { confirmed: 0.42, partial: 0.28 },
  balanced: { confirmed: 0.32, partial: 0.22 },
  loose: { confirmed: 0.25, partial: 0.15 },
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
