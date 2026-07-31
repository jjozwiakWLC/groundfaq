import { describe, expect, it } from "vitest";
import {
  getMaxFileSources,
  getMaxPagesPerCrawl,
  getMaxUrlSources,
  getMessageLimit,
} from "./plans";

describe("plan crawl caps", () => {
  it("keeps Free small enough for cost control", () => {
    expect(getMaxUrlSources("free")).toBe(1);
    expect(getMaxPagesPerCrawl("free")).toBe(25);
    expect(getMaxFileSources("free")).toBe(1);
    expect(getMessageLimit("free")).toBe(50);
  });

  it("caps Starter below mega-catalog crawls", () => {
    expect(getMaxUrlSources("starter")).toBe(5);
    expect(getMaxPagesPerCrawl("starter")).toBe(100);
  });

  it("gives Growth higher but finite page caps", () => {
    expect(getMaxUrlSources("growth")).toBe(50);
    expect(getMaxPagesPerCrawl("growth")).toBe(500);
    expect(getMessageLimit("growth")).toBeNull();
  });
});
