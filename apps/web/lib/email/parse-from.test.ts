import { describe, expect, it } from "vitest";
import { parseFromAddress } from "./parse-from";

describe("parseFromAddress", () => {
  it("parses Name <email>", () => {
    expect(parseFromAddress("GroundFAQ <noreply@groundfaq.app>")).toEqual({
      email: "noreply@groundfaq.app",
      name: "GroundFAQ",
    });
  });

  it("parses bare email", () => {
    expect(parseFromAddress("noreply@groundfaq.app")).toEqual({
      email: "noreply@groundfaq.app",
    });
  });
});
