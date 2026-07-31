import { describe, expect, it, vi } from "vitest";
import {
  generateAnswer,
  UNKNOWN_ANSWER_TEXT,
  UNKNOWN_ANSWER_TEXT_BY_LOCALE,
  type RetrievedChunk,
} from "./answer";

const RETURN_POLICY_CHUNK: RetrievedChunk = {
  id: "chunk-return-policy",
  sourceId: "source-1",
  title: "Sparkle Clean Co. — Returns & Refunds",
  locator: "offset:0-320",
  url: "https://sparkleclean.example/policies/returns",
  content:
    "Sparkle Clean Co. offers a 14 day return window on all unused supply purchases. " +
    "Refunds are issued to the original payment method within 5 business days of us receiving the return.",
  score: 0.86,
};

const HOURS_CHUNK: RetrievedChunk = {
  id: "chunk-hours",
  sourceId: "source-1",
  title: "Sparkle Clean Co. — Hours",
  locator: "offset:320-420",
  url: "https://sparkleclean.example/contact",
  content: "Our team is available Monday to Friday, 8am to 6pm.",
  score: 0.6,
};

function fixtureRetrieve(chunks: RetrievedChunk[]) {
  return vi.fn(async () => chunks);
}

describe("generateAnswer", () => {
  it("returns confirmed with citations and trailing markers by default", async () => {
    const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK, HOURS_CHUNK]);
    const complete = vi.fn(async () => "You can return unused supplies within 14 days.");

    const result = await generateAnswer({
      message: "What is the return window?",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
    });

    expect(result.status).toBe("confirmed");
    expect(result.leadForm).toBe(false);
    // Weak second chunk (0.6 vs 0.86) is omitted from citations.
    expect(result.answer).toBe("You can return unused supplies within 14 days. [1]");
    expect(result.citations).toHaveLength(1);
    expect(result.citations[0]).toMatchObject({
      sourceId: "source-1",
      title: "Sparkle Clean Co. — Returns & Refunds",
      locator: "offset:0-320",
    });
    expect(result.usedChunkIds).toEqual(["chunk-return-policy", "chunk-hours"]);
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it("returns unknown with a lead form and never calls the LLM when there is no relevant evidence", async () => {
    const retrieve = fixtureRetrieve([]);
    const complete = vi.fn(async () => "should never be called");

    const result = await generateAnswer({
      message: "Do you offer helicopter tours?",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
    });

    expect(result.status).toBe("unknown");
    expect(result.leadForm).toBe(true);
    expect(result.answer).toBe(UNKNOWN_ANSWER_TEXT);
    expect(result.suggestedQuestions?.length).toBeGreaterThan(0);
    expect(result.citations).toEqual([]);
    expect(complete).not.toHaveBeenCalled();
  });

  it("returns English unknown copy for any visitor language", async () => {
    const retrieve = fixtureRetrieve([]);
    const result = await generateAnswer({
      message: "Czy oferujecie wycieczki helikopterem?",
      strictMode: "balanced",
      retrieve,
      provider: { complete: vi.fn() },
    });
    expect(result.answer).toBe(UNKNOWN_ANSWER_TEXT_BY_LOCALE.en);
    expect(result.suggestedQuestions?.[0]).toMatch(/services|collaboration|quote/i);
  });

  it("uses agent suggested questions to guide after unknown", async () => {
    const retrieve = fixtureRetrieve([]);
    const result = await generateAnswer({
      message: "Do you offer helicopter tours?",
      strictMode: "balanced",
      retrieve,
      provider: { complete: vi.fn() },
      suggestedQuestions: ["What WordPress services do you offer?", "How does a rescue mission work?"],
    });
    expect(result.status).toBe("unknown");
    expect(result.suggestedQuestions).toEqual([
      "What WordPress services do you offer?",
      "How does a rescue mission work?",
    ]);
  });

  it("returns unknown when retrieved chunks score too low for the agent's strict mode", async () => {
    const retrieve = fixtureRetrieve([{ ...HOURS_CHUNK, score: 0.27 }]);
    const complete = vi.fn(async () => "should never be called");

    const result = await generateAnswer({
      message: "Do you offer helicopter tours?",
      strictMode: "strict",
      retrieve,
      provider: { complete },
    });

    expect(result.status).toBe("unknown");
    expect(result.leadForm).toBe(true);
    expect(complete).not.toHaveBeenCalled();
  });

  it("caps chunks sent to the LLM at maxChunks and citations at 2 close-scoring URLs", async () => {
    const manyChunks = Array.from({ length: 12 }, (_, i) => ({
      ...RETURN_POLICY_CHUNK,
      id: `chunk-${i}`,
      locator: `offset:${i}-${i + 1}`,
      url: `https://sparkleclean.example/policies/returns/${i}`,
      score: 0.9 - i * 0.01,
    }));
    const retrieve = fixtureRetrieve(manyChunks);
    const complete = vi.fn(async () => "Answer grounded in sources.");

    const result = await generateAnswer({
      message: "What is the return window?",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
      maxChunks: 8,
    });

    expect(result.usedChunkIds).toHaveLength(8);
    expect(result.citations.length).toBeLessThanOrEqual(2);
    expect(result.citations.length).toBeGreaterThanOrEqual(1);
  });

  it("falls back to unknown + leadForm if the LLM returns an empty completion", async () => {
    const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK]);
    const complete = vi.fn(async () => "   ");

    const result = await generateAnswer({
      message: "What is the return window?",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
    });

    expect(result.answer).toBe(UNKNOWN_ANSWER_TEXT);
    expect(result.status).toBe("unknown");
    expect(result.leadForm).toBe(true);
    expect(result.citations).toEqual([]);
  });

  it("returns partial with citations and no lead form for mid-score evidence", async () => {
    const retrieve = fixtureRetrieve([{ ...RETURN_POLICY_CHUNK, score: 0.25 }]);
    const complete = vi.fn(async () => "Returns are allowed within 14 days for unused supplies.");

    const result = await generateAnswer({
      message: "What is the return window?",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
      citationMode: "collapsed",
    });

    expect(result.status).toBe("partial");
    expect(result.leadForm).toBe(false);
    expect(result.citations.length).toBeGreaterThan(0);
    expect(result.answer).not.toMatch(/\[\d+\]/);
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it("strips citations and marks unknown when the model refuses despite retrieval", async () => {
    const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK]);
    const complete = vi.fn(
      async () => "Nie ma informacji na temat tej osoby w dostarczonych źródłach."
    );
    const result = await generateAnswer({
      message: "Kim jest Jan Kowalski?",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
      citationMode: "inline_collapsed",
    });
    expect(result.status).toBe("unknown");
    expect(result.leadForm).toBe(true);
    expect(result.citations).toEqual([]);
    expect(result.answer).not.toMatch(/\[\d+\]/);
  });

  it("omits citations entirely when citationMode is off", async () => {
    const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK]);
    const complete = vi.fn(async () => "Returns within 14 days.");
    const result = await generateAnswer({
      message: "What is the return window?",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
      citationMode: "off",
    });
    expect(result.citations).toEqual([]);
    expect(result.answer).not.toMatch(/\[\d+\]/);
  });

  it("skips lead form on unknown when leadFormEnabled is false", async () => {
    const retrieve = fixtureRetrieve([]);
    const result = await generateAnswer({
      message: "Helicopter tours?",
      strictMode: "balanced",
      retrieve,
      provider: { complete: vi.fn() },
      leadFormEnabled: false,
    });
    expect(result.status).toBe("unknown");
    expect(result.leadForm).toBe(false);
  });

  it("returns conversational small-talk without badge, lead form, or retrieval when enabled", async () => {
    const retrieve = fixtureRetrieve([]);
    const complete = vi.fn(async () => "should never be called");

    const result = await generateAnswer({
      message: "siema",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
      smallTalkEnabled: true,
      suggestedQuestions: ["Ile trwa wysyłka?"],
    });

    expect(result.status).toBeNull();
    expect(result.reason).toBe("small_talk");
    expect(result.leadForm).toBe(false);
    expect(result.suggestedQuestions).toEqual(["Ile trwa wysyłka?"]);
    expect(result.answer.toLowerCase()).toMatch(/hey/);
    expect(retrieve).not.toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
  });

  it("treats siemasz as small-talk without citations", async () => {
    const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK]);
    const result = await generateAnswer({
      message: "siemasz",
      strictMode: "balanced",
      retrieve,
      provider: { complete: vi.fn(async () => "should not run") },
      smallTalkEnabled: true,
    });
    expect(result.reason).toBe("small_talk");
    expect(result.citations).toEqual([]);
    expect(result.status).toBeNull();
    expect(retrieve).not.toHaveBeenCalled();
  });

  it("opens lead form without RAG/citations for lead-capture intent", async () => {
    const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK]);
    const complete = vi.fn(async () => "should not run");
    const result = await generateAnswer({
      message: "zbierz mnie jako leada",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
      smallTalkEnabled: true,
      leadFormEnabled: true,
    });
    expect(result.reason).toBe("lead_intent");
    expect(result.status).toBeNull();
    expect(result.leadForm).toBe(true);
    expect(result.citations).toEqual([]);
    expect(result.answer.toLowerCase()).toMatch(/formularz|kontakt|below|form/);
    expect(retrieve).not.toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
  });

  it("opens lead form when the visitor pastes only an email", async () => {
    const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK]);
    const result = await generateAnswer({
      message: "jakub@lemoon-web.pl",
      strictMode: "balanced",
      retrieve,
      provider: { complete: vi.fn() },
      leadFormEnabled: true,
    });
    expect(result.reason).toBe("lead_intent");
    expect(result.leadForm).toBe(true);
    expect(result.citations).toEqual([]);
    expect(retrieve).not.toHaveBeenCalled();
  });

  it("marks Polish source-refusal as unknown with lead form and no citations", async () => {
    const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK]);
    const complete = vi.fn(
      async () =>
        "Nie mogę udzielić informacji na temat adresu e-mail, ponieważ nie jest on zawarty w dostarczonych źródłach."
    );
    const result = await generateAnswer({
      message: "jakub@example.com co o mnie wiecie?",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
    });
    expect(result.status).toBe("unknown");
    expect(result.leadForm).toBe(true);
    expect(result.citations).toEqual([]);
    expect(result.answer).toMatch(/contact|knowledge base/i);
  });

  it("treats „źródła nie zawierają” as unknown without fake citations", async () => {
    const retrieve = fixtureRetrieve([RETURN_POLICY_CHUNK]);
    const complete = vi.fn(
      async () => "Źródła nie zawierają informacji na temat czasu wdrożenia GroundFAQ."
    );
    const result = await generateAnswer({
      message: "Ile trwa wdrożenie GroundFAQ?",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
    });
    expect(result.status).toBe("unknown");
    expect(result.citations).toEqual([]);
    expect(result.leadForm).toBe(true);
    expect(result.answer).not.toMatch(/\[\d+\]/);
  });

  it("does not treat greetings as small-talk when the feature is disabled", async () => {
    const retrieve = fixtureRetrieve([]);
    const complete = vi.fn(async () => "should never be called");

    const result = await generateAnswer({
      message: "siema",
      strictMode: "balanced",
      retrieve,
      provider: { complete },
      smallTalkEnabled: false,
    });

    expect(result.status).toBe("unknown");
    expect(result.leadForm).toBe(true);
    expect(retrieve).toHaveBeenCalledTimes(1);
  });
});
