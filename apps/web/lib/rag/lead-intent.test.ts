import { describe, expect, it } from "vitest";
import { isLeadCaptureIntent, isEmailOnlyMessage } from "./lead-intent";

describe("isEmailOnlyMessage", () => {
  it.each(["jakub@lemoon-web.pl", "  test+tag@example.com  "])(
    "detects email-only: %s",
    (msg) => {
      expect(isEmailOnlyMessage(msg)).toBe(true);
    }
  );

  it.each(["jakub@lemoon-web.pl proszę o kontakt", "Ile trwa wysyłka?"])(
    "rejects mixed/non-email: %s",
    (msg) => {
      expect(isEmailOnlyMessage(msg)).toBe(false);
    }
  );
});

describe("isLeadCaptureIntent", () => {
  it.each([
    "chciałbym żebyś poprosił mnie o maila",
    "zbierz mnie jako leada",
    "no dobra ale zbierz mnie jako leada",
    "zostawiam kontakt",
    "proszę o kontakt",
    "chcę zostawić dane",
    "collect my lead",
    "please take my email",
    "jakub@lemoon-web.pl",
  ])("detects lead intent: %s", (msg) => {
    expect(isLeadCaptureIntent(msg)).toBe(true);
  });

  it.each([
    "Ile trwa wysyłka?",
    "What is your return policy?",
    "siema",
    "Czy macie lead scoring w produkcie?",
  ])("rejects non-lead: %s", (msg) => {
    expect(isLeadCaptureIntent(msg)).toBe(false);
  });
});
