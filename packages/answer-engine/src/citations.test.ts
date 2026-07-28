import { describe, expect, it } from "vitest";
import { buildCitations } from "./citations";

describe("buildCitations", () => {
  it("maps chunk fields onto citations", () => {
    const citations = buildCitations([
      {
        sourceId: "src-1",
        title: "Pricing FAQ",
        locator: "p.2",
        url: "https://example.com/pricing",
        excerpt: "We offer three plans...",
      },
    ]);
    expect(citations).toEqual([
      {
        sourceId: "src-1",
        title: "Pricing FAQ",
        locator: "p.2",
        url: "https://example.com/pricing",
        excerpt: "We offer three plans...",
      },
    ]);
  });

  it("de-dupes by sourceId + locator, keeping the first occurrence", () => {
    const citations = buildCitations([
      { sourceId: "src-1", title: "Doc A", locator: "p.1", excerpt: "first" },
      { sourceId: "src-1", title: "Doc A (stale title)", locator: "p.1", excerpt: "second" },
      { sourceId: "src-1", title: "Doc A", locator: "p.2", excerpt: "third" },
      { sourceId: "src-2", title: "Doc B", locator: "p.1", excerpt: "fourth" },
    ]);
    expect(citations).toEqual([
      { sourceId: "src-1", title: "Doc A", locator: "p.1", excerpt: "first" },
      { sourceId: "src-1", title: "Doc A", locator: "p.2", excerpt: "third" },
      { sourceId: "src-2", title: "Doc B", locator: "p.1", excerpt: "fourth" },
    ]);
  });

  it("returns an empty array for no chunks", () => {
    expect(buildCitations([])).toEqual([]);
  });

  it("preserves an omitted or null url", () => {
    const citations = buildCitations([
      { sourceId: "src-1", title: "Doc A", locator: "p.1", excerpt: "no url here" },
      { sourceId: "src-2", title: "Doc B", locator: "p.1", url: null, excerpt: "null url" },
    ]);
    expect(citations[0].url).toBeUndefined();
    expect(citations[1].url).toBeNull();
  });
});
