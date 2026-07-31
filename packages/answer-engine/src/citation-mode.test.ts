import { describe, expect, it } from "vitest";
import { CITATION_MODES, isCitationMode } from "./citation-mode";

describe("citation-mode", () => {
  it("exposes the three modes", () => {
    expect(CITATION_MODES).toEqual(["off", "collapsed", "inline_collapsed"]);
  });

  it("accepts valid modes", () => {
    for (const mode of CITATION_MODES) {
      expect(isCitationMode(mode)).toBe(true);
    }
  });

  it("rejects invalid modes", () => {
    expect(isCitationMode("always")).toBe(false);
    expect(isCitationMode("")).toBe(false);
  });
});
