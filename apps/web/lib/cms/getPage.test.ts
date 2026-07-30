import { describe, expect, it } from "vitest";
import { normalizePageSlug } from "./getPage";

describe("normalizePageSlug", () => {
  it("maps empty and home aliases to home", () => {
    expect(normalizePageSlug("")).toBe("home");
    expect(normalizePageSlug("home")).toBe("home");
    expect(normalizePageSlug("/")).toBe("home");
  });

  it("strips leading slashes", () => {
    expect(normalizePageSlug("/features")).toBe("features");
  });
});
