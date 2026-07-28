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
      assessSufficiency({ chunkScores: [0.55], strictMode: "strict" }).status
    ).toBe("partial");
  });

  it("uses the top score, not the average, for gating", () => {
    expect(
      assessSufficiency({ chunkScores: [0.1, 0.9], strictMode: "strict" }).status
    ).toBe("confirmed");
  });

  describe("strict / quotes_only thresholds (confirmed >= 0.75, partial >= 0.55)", () => {
    for (const strictMode of ["strict", "quotes_only"] as const) {
      it(`${strictMode}: confirmed at 0.75`, () => {
        expect(assessSufficiency({ chunkScores: [0.75], strictMode }).status).toBe(
          "confirmed"
        );
      });
      it(`${strictMode}: partial at 0.55`, () => {
        expect(assessSufficiency({ chunkScores: [0.55], strictMode }).status).toBe(
          "partial"
        );
      });
      it(`${strictMode}: unknown just below 0.55`, () => {
        expect(assessSufficiency({ chunkScores: [0.549], strictMode }).status).toBe(
          "unknown"
        );
      });
    }
  });

  describe("balanced thresholds (confirmed >= 0.65, partial >= 0.45)", () => {
    it("confirmed at 0.65", () => {
      expect(
        assessSufficiency({ chunkScores: [0.65], strictMode: "balanced" }).status
      ).toBe("confirmed");
    });
    it("partial at 0.45", () => {
      expect(
        assessSufficiency({ chunkScores: [0.45], strictMode: "balanced" }).status
      ).toBe("partial");
    });
    it("unknown just below 0.45", () => {
      expect(
        assessSufficiency({ chunkScores: [0.449], strictMode: "balanced" }).status
      ).toBe("unknown");
    });
  });

  describe("loose thresholds (confirmed >= 0.55, partial >= 0.35)", () => {
    it("confirmed at 0.55", () => {
      expect(
        assessSufficiency({ chunkScores: [0.55], strictMode: "loose" }).status
      ).toBe("confirmed");
    });
    it("partial at 0.35", () => {
      expect(
        assessSufficiency({ chunkScores: [0.35], strictMode: "loose" }).status
      ).toBe("partial");
    });
    it("unknown just below 0.35", () => {
      expect(
        assessSufficiency({ chunkScores: [0.349], strictMode: "loose" }).status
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
