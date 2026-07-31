import { describe, expect, it } from "vitest";
import {
  buildSmallTalkReply,
  detectSmallTalkLocale,
  isSmallTalk,
  resolveSuggestedQuestions,
} from "./small-talk";

describe("isSmallTalk", () => {
  it.each([
    "siema",
    "siemanko",
    "siemasz",
    "siemka",
    "cześć",
    "Cześć!",
    "hej",
    "hejka",
    "elo",
    "yo",
    "hi",
    "Hello",
    "dzień dobry",
    "Hey 👋",
  ])("detects greeting %s", (msg) => {
    expect(isSmallTalk(msg)).toBe(true);
  });

  it.each([
    "Ile trwa wysyłka?",
    "How long does shipping take?",
    "siema, nie działa mi panel admina i nie mogę się zalogować",
    "",
  ])("rejects non-greeting %s", (msg) => {
    expect(isSmallTalk(msg)).toBe(false);
  });
});

describe("detectSmallTalkLocale", () => {
  it("always returns English (product is EN-only)", () => {
    expect(detectSmallTalkLocale("siema")).toBe("en");
    expect(detectSmallTalkLocale("dzień dobry")).toBe("en");
    expect(detectSmallTalkLocale("hi")).toBe("en");
  });
});

describe("buildSmallTalkReply", () => {
  it("replies in English without unknown wording and includes suggestions", () => {
    const result = buildSmallTalkReply("siema");
    expect(result.locale).toBe("en");
    expect(result.answer.toLowerCase()).toMatch(/hey/);
    expect(result.answer.toLowerCase()).not.toContain("unknown");
    expect(result.suggestedQuestions).toHaveLength(3);
    expect(result.answer).toContain(result.suggestedQuestions[0]);
  });

  it("uses configured questions when provided", () => {
    const custom = ["Custom Q1?", "Custom Q2?"];
    const result = buildSmallTalkReply("hi", custom);
    expect(result.suggestedQuestions).toEqual(custom);
    expect(result.answer).toContain("Custom Q1?");
  });
});

describe("resolveSuggestedQuestions", () => {
  it("prefers configured list", () => {
    expect(resolveSuggestedQuestions(["A?", "B?"], "en")).toEqual(["A?", "B?"]);
  });
});
