import { describe, expect, it } from "vitest";
import { isSameHost, normalizeUrl, resolveCrawlableLink } from "./crawl-links";

describe("isSameHost", () => {
  it("matches identical hosts regardless of path", () => {
    expect(isSameHost("https://example.com/a", "https://example.com/b")).toBe(true);
  });

  it("rejects different hosts", () => {
    expect(isSameHost("https://other.com/a", "https://example.com/b")).toBe(false);
  });

  it("treats subdomains as different hosts", () => {
    expect(isSameHost("https://blog.example.com", "https://example.com")).toBe(false);
  });

  it("returns false for invalid URLs instead of throwing", () => {
    expect(isSameHost("not a url", "https://example.com")).toBe(false);
  });
});

describe("normalizeUrl", () => {
  it("strips the fragment", () => {
    expect(normalizeUrl("https://example.com/page#section")).toBe("https://example.com/page");
  });

  it("strips a single trailing slash on non-root paths", () => {
    expect(normalizeUrl("https://example.com/page/")).toBe("https://example.com/page");
  });

  it("keeps the root path slash", () => {
    expect(normalizeUrl("https://example.com/")).toBe("https://example.com/");
  });
});

describe("resolveCrawlableLink", () => {
  const base = "https://example.com/blog/post-1";

  it("resolves a relative same-host link to an absolute URL", () => {
    expect(resolveCrawlableLink("/pricing", base)).toBe("https://example.com/pricing");
  });

  it("resolves a same-host absolute link", () => {
    expect(resolveCrawlableLink("https://example.com/about", base)).toBe("https://example.com/about");
  });

  it("rejects cross-host links", () => {
    expect(resolveCrawlableLink("https://other.com/page", base)).toBeNull();
  });

  it("rejects mailto/tel/javascript schemes", () => {
    expect(resolveCrawlableLink("mailto:hi@example.com", base)).toBeNull();
    expect(resolveCrawlableLink("tel:+15551234567", base)).toBeNull();
    expect(resolveCrawlableLink("javascript:void(0)", base)).toBeNull();
  });

  it("rejects static asset extensions", () => {
    expect(resolveCrawlableLink("/brochure.pdf", base)).toBeNull();
    expect(resolveCrawlableLink("/logo.png", base)).toBeNull();
    expect(resolveCrawlableLink("/app.js", base)).toBeNull();
  });

  it("drops fragments so anchors on the same page dedupe", () => {
    expect(resolveCrawlableLink("#top", base)).toBe(normalizeUrl(base));
  });

  it("returns null for unparseable hrefs", () => {
    expect(resolveCrawlableLink("http://[::1", base)).toBeNull();
  });
});
