import { describe, expect, it } from "vitest";
import { chunkText } from "./chunk";

describe("chunkText", () => {
  it("splits long text into overlapping chunks under max chars", () => {
    const text = "a".repeat(5000);
    const chunks = chunkText(text, { maxChars: 1000, overlap: 100 });
    expect(chunks.length).toBeGreaterThan(4);
    expect(chunks.every((c) => c.content.length <= 1000)).toBe(true);
  });

  it("returns an empty array for empty input", () => {
    expect(chunkText("", { maxChars: 1000, overlap: 100 })).toEqual([]);
  });

  it("returns an empty array for whitespace-only input", () => {
    expect(chunkText("   \n\t  ", { maxChars: 1000, overlap: 100 })).toEqual([]);
  });

  it("collapses internal whitespace before chunking", () => {
    const chunks = chunkText("hello    world\n\nfoo", { maxChars: 1000, overlap: 100 });
    expect(chunks).toEqual([{ content: "hello world foo", start: 0, end: 15 }]);
  });

  it("produces overlapping, contiguous chunks covering the full text", () => {
    const text = "a".repeat(2500);
    const chunks = chunkText(text, { maxChars: 1000, overlap: 100 });
    expect(chunks).toHaveLength(3);
    expect(chunks[0]).toEqual({ content: text.slice(0, 1000), start: 0, end: 1000 });
    expect(chunks[1]).toEqual({ content: text.slice(900, 1900), start: 900, end: 1900 });
    expect(chunks[2]).toEqual({ content: text.slice(1800, 2500), start: 1800, end: 2500 });
  });

  it("returns a single chunk when text fits within maxChars", () => {
    const chunks = chunkText("short text", { maxChars: 1000, overlap: 100 });
    expect(chunks).toEqual([{ content: "short text", start: 0, end: 10 }]);
  });

  it("throws when maxChars is not positive", () => {
    expect(() => chunkText("abc", { maxChars: 0, overlap: 0 })).toThrow(
      /maxChars must be > 0/
    );
  });

  it("throws when overlap >= maxChars (would infinite-loop)", () => {
    expect(() => chunkText("a".repeat(500), { maxChars: 100, overlap: 100 })).toThrow(
      /overlap must be >= 0 and < maxChars/
    );
  });
});
