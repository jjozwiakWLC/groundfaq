import { describe, expect, it } from "vitest";
import { usageLevel, usagePercent } from "./usage-display";

describe("usagePercent", () => {
  it("caps at 100", () => {
    expect(usagePercent(60, 50)).toBe(100);
  });

  it("rounds mid values", () => {
    expect(usagePercent(25, 50)).toBe(50);
  });

  it("is zero when unlimited", () => {
    expect(usagePercent(100, null)).toBe(0);
  });
});

describe("usageLevel", () => {
  it("is ok below 80%", () => {
    expect(usageLevel(39, 50)).toBe("ok");
  });

  it("warns at 80%", () => {
    expect(usageLevel(40, 50)).toBe("warn");
  });

  it("limits at cap", () => {
    expect(usageLevel(50, 50)).toBe("limit");
  });

  it("never limits unlimited plans", () => {
    expect(usageLevel(999_999, null)).toBe("ok");
  });
});
