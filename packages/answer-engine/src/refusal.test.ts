import { describe, expect, it } from "vitest";
import { isSourceRefusalAnswer } from "./refusal";

describe("isSourceRefusalAnswer", () => {
  it.each([
    "Nie ma informacji na temat Jakuba Jóźwiaka w dostarczonych źródłach.",
    "I don't have enough information in the provided sources about that.",
    "There is no information about this in the sources.",
    "The sources do not mention this person.",
    "Nie mogę udzielić informacji na temat adresu e-mail jakub@lemoon-web.pl, ponieważ nie jest on zawarty w dostarczonych źródłach.",
    "Nie ma wystarczających informacji w dostarczonych źródłach na temat procesu zbierania leadów.",
    "Brak wystarczających informacji w źródłach.",
    "Źródła nie zawierają informacji na temat czasu wdrożenia GroundFAQ.",
    "Dostarczone źródła nie zawierają danych o cenie kota kosmicznego.",
  ])("detects refusal: %s", (text) => {
    expect(isSourceRefusalAnswer(text)).toBe(true);
  });

  it.each([
    "Lemoon Web builds WordPress sites and online stores in Olsztyn.",
    "Wysyłka trwa zwykle 2 dni robocze.",
  ])("allows factual answers: %s", (text) => {
    expect(isSourceRefusalAnswer(text)).toBe(false);
  });
});
