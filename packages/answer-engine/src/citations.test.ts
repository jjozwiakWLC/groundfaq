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

  it("de-dupes by URL when present, else sourceId+locator", () => {
    const citations = buildCitations([
      {
        sourceId: "src-1",
        title: "Doc A",
        locator: "p.1",
        url: "https://ex.com/a",
        excerpt: "first",
      },
      {
        sourceId: "src-1",
        title: "Doc A (stale)",
        locator: "p.2",
        url: "https://ex.com/a",
        excerpt: "second",
      },
      {
        sourceId: "src-1",
        title: "Doc A",
        locator: "p.3",
        url: "https://ex.com/b",
        excerpt: "third",
      },
      { sourceId: "src-2", title: "Doc B", locator: "p.1", excerpt: "fourth" },
    ]);
    expect(citations).toHaveLength(3);
    expect(citations[0].excerpt).toBe("first");
    expect(citations[1].url).toBe("https://ex.com/b");
    expect(citations[2].sourceId).toBe("src-2");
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

  it("de-dupes by normalized URL keeping first, then caps at max", () => {
    const citations = buildCitations(
      [
        {
          sourceId: "s1",
          title: "A",
          locator: "o:1",
          url: "https://lemoon-web.pl/portfolio/a/",
          excerpt: "1",
        },
        {
          sourceId: "s1",
          title: "A again",
          locator: "o:2",
          url: "https://lemoon-web.pl/portfolio/a",
          excerpt: "2",
        },
        {
          sourceId: "s1",
          title: "B",
          locator: "o:3",
          url: "https://lemoon-web.pl/portfolio/b",
          excerpt: "3",
        },
        {
          sourceId: "s1",
          title: "C",
          locator: "o:4",
          url: "https://lemoon-web.pl/portfolio/c",
          excerpt: "4",
        },
        {
          sourceId: "s1",
          title: "D",
          locator: "o:5",
          url: "https://lemoon-web.pl/portfolio/d",
          excerpt: "5",
        },
      ],
      { max: 3 }
    );
    expect(citations).toHaveLength(3);
    expect(citations.map((c) => c.url)).toEqual([
      "https://lemoon-web.pl/portfolio/a/",
      "https://lemoon-web.pl/portfolio/b",
      "https://lemoon-web.pl/portfolio/c",
    ]);
  });
});
