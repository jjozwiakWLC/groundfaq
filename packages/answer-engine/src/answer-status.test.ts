import { describe, expect, it } from "vitest";
import {
  ANSWER_STATUSES,
  STRICT_MODES,
  isAnswerStatus,
  isStrictMode,
  type AnswerStatus,
  type StrictMode,
} from "./answer-status";

describe("answer-status", () => {
  it("exposes the expected AnswerStatus values", () => {
    expect(ANSWER_STATUSES).toEqual(["confirmed", "partial", "unknown"]);
  });

  it("exposes the expected StrictMode values", () => {
    expect(STRICT_MODES).toEqual(["loose", "balanced", "strict", "quotes_only"]);
  });

  it("isAnswerStatus accepts every valid status", () => {
    const statuses: AnswerStatus[] = ["confirmed", "partial", "unknown"];
    for (const status of statuses) {
      expect(isAnswerStatus(status)).toBe(true);
    }
  });

  it("isAnswerStatus rejects invalid values", () => {
    expect(isAnswerStatus("bogus")).toBe(false);
    expect(isAnswerStatus("")).toBe(false);
  });

  it("isStrictMode accepts every valid mode", () => {
    const modes: StrictMode[] = ["loose", "balanced", "strict", "quotes_only"];
    for (const mode of modes) {
      expect(isStrictMode(mode)).toBe(true);
    }
  });

  it("isStrictMode rejects invalid values", () => {
    expect(isStrictMode("bogus")).toBe(false);
    expect(isStrictMode("")).toBe(false);
  });
});
