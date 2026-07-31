import { describe, expect, it } from "vitest";
import {
  filterUrlsByRobots,
  isPathAllowedByRobots,
  parseRobotsTxt,
} from "./robots";

describe("parseRobotsTxt", () => {
  it("reads Disallow for User-agent *", () => {
    const rules = parseRobotsTxt(`
User-agent: *
Disallow: /admin
Disallow: /private/
Allow: /private/public
`);
    expect(rules.disallows).toEqual(["/admin", "/private/"]);
    expect(rules.allows).toEqual(["/private/public"]);
  });

  it("ignores other user-agents", () => {
    const rules = parseRobotsTxt(`
User-agent: Googlebot
Disallow: /
User-agent: *
Disallow: /tmp
`);
    expect(rules.disallows).toEqual(["/tmp"]);
  });
});

describe("isPathAllowedByRobots", () => {
  const rules = parseRobotsTxt(`
User-agent: *
Disallow: /private
Allow: /private/ok
`);

  it("blocks disallowed prefixes", () => {
    expect(isPathAllowedByRobots("/private/secret", rules)).toBe(false);
  });

  it("allows longer Allow over Disallow", () => {
    expect(isPathAllowedByRobots("/private/ok/page", rules)).toBe(true);
  });

  it("allows unmarked paths", () => {
    expect(isPathAllowedByRobots("/faq", rules)).toBe(true);
  });
});

describe("filterUrlsByRobots", () => {
  it("filters absolute urls", () => {
    const rules = parseRobotsTxt("User-agent: *\nDisallow: /secret\n");
    expect(
      filterUrlsByRobots(
        ["https://ex.com/faq", "https://ex.com/secret/x"],
        rules
      )
    ).toEqual(["https://ex.com/faq"]);
  });
});
