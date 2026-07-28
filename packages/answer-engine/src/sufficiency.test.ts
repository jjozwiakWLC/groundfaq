import { describe, expect, it } from "vitest";
import { assessSufficiency } from "./sufficiency";

describe("assessSufficiency", () => {
  it("returns unknown when no chunks", () => {
    expect(assessSufficiency({ chunkScores: [], strictMode: "strict" })).toEqual({
      status: "unknown",
      reason: "no_evidence",
    });
  });

  it("returns confirmed for high top score in balanced mode", () => {
    expect(
      assessSufficiency({ chunkScores: [0.82, 0.5], strictMode: "balanced" }).status
    ).toBe("confirmed");
  });

  it("returns partial for mid scores in strict mode", () => {
    expect(
      assessSufficiency({ chunkScores: [0.3], strictMode: "strict" }).status
    ).toBe("partial");
  });

  it("uses the top score, not the average, for gating", () => {
    expect(
      assessSufficiency({ chunkScores: [0.1, 0.9], strictMode: "strict" }).status
    ).toBe("confirmed");
  });

  describe("strict / quotes_only thresholds (confirmed >= 0.42, partial >= 0.28)", () => {
    for (const strictMode of ["strict", "quotes_only"] as const) {
      it(`${strictMode}: confirmed at 0.42`, () => {
        expect(assessSufficiency({ chunkScores: [0.42], strictMode }).status).toBe(
          "confirmed"
        );
      });
      it(`${strictMode}: partial at 0.28`, () => {
        expect(assessSufficiency({ chunkScores: [0.28], strictMode }).status).toBe(
          "partial"
        );
      });
      it(`${strictMode}: unknown just below 0.28`, () => {
        expect(assessSufficiency({ chunkScores: [0.279], strictMode }).status).toBe(
          "unknown"
        );
      });
    }
  });

  describe("balanced thresholds (confirmed >= 0.32, partial >= 0.22)", () => {
    it("confirmed at 0.32", () => {
      expect(
        assessSufficiency({ chunkScores: [0.32], strictMode: "balanced" }).status
      ).toBe("confirmed");
    });
    it("partial at 0.22", () => {
      expect(
        assessSufficiency({ chunkScores: [0.22], strictMode: "balanced" }).status
      ).toBe("partial");
    });
    it("unknown just below 0.22", () => {
      expect(
        assessSufficiency({ chunkScores: [0.219], strictMode: "balanced" }).status
      ).toBe("unknown");
    });
  });

  describe("loose thresholds (confirmed >= 0.25, partial >= 0.15)", () => {
    it("confirmed at 0.25", () => {
      expect(
        assessSufficiency({ chunkScores: [0.25], strictMode: "loose" }).status
      ).toBe("confirmed");
    });
    it("partial at 0.15", () => {
      expect(
        assessSufficiency({ chunkScores: [0.15], strictMode: "loose" }).status
      ).toBe("partial");
    });
    it("unknown just below 0.15", () => {
      expect(
        assessSufficiency({ chunkScores: [0.149], strictMode: "loose" }).status
      ).toBe("unknown");
    });
  });

  it("returns unknown for invalid strictMode at runtime", () => {
    expect(
      assessSufficiency({
        chunkScores: [0.99],
        strictMode: "not-a-mode" as "balanced",
      })
    ).toEqual({ status: "unknown", reason: "insufficient_evidence" });
  });
});
