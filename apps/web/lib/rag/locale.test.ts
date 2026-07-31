import { describe, expect, it } from "vitest";
import { detectMessageLocale, inferLocaleFromTexts } from "./locale";

describe("detectMessageLocale", () => {
  it.each([
    "siema",
    "Ile trwa wysyłka?",
    "hello",
    "How long does shipping take?",
    "jakub@test.pl",
  ])("always returns English: %s", (msg) => {
    expect(detectMessageLocale(msg)).toBe("en");
  });

  it("ignores fallback — product is EN-only", () => {
    expect(detectMessageLocale("siema", "en")).toBe("en");
  });
});

describe("inferLocaleFromTexts", () => {
  it("always returns English", () => {
    expect(inferLocaleFromTexts(["Ile trwa wysyłka?", "Jakie są godziny wsparcia?"])).toBe("en");
    expect(inferLocaleFromTexts([])).toBe("en");
  });
});
