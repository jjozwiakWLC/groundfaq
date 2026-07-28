import { describe, expect, it } from "vitest";
import { DEMO_WIDGET_KEY } from "./demo-constants";

describe("demo constants", () => {
  it("uses a stable public widget key", () => {
    expect(DEMO_WIDGET_KEY).toMatch(/^wk_demo_/);
  });
});
