import { describe, expect, it, vi } from "vitest";
import { generateAnswer, UNKNOWN_ANSWER_TEXT, type RetrievedChunk } from "./answer";

// Fixture KB: a fictional cleaning company's return policy, chunked as the
// worker would (see `apps/worker/src/lib/ingest-document.ts`).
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
  it("returns confirmed with a citation when retrieval finds strong evidence", async () => {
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
    expect(result.answer).toBe("You can return unused supplies within 14 days.");
    expect(result.citations).toHaveLength(2);
    expect(result.citations[0]).toMatchObject({
      sourceId: "source-1",
      title: "Sparkle Clean Co. — Returns & Refunds",
      locator: "offset:0-320",
    });
    expect(result.usedChunkIds).toEqual(["chunk-return-policy", "chunk-hours"]);

    // The LLM is only called with the retrieved sources — never invoked
    // before sufficiency is confirmed.
    expect(complete).toHaveBeenCalledTimes(1);
    const { user } = complete.mock.calls[0][0];
    expect(user).toContain("14 day return window");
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
    expect(result.citations).toEqual([]);
    expect(result.usedChunkIds).toEqual([]);
    expect(complete).not.toHaveBeenCalled();
  });

  it("returns unknown when retrieved chunks score too low for the agent's strict mode", async () => {
    // Strict partial gate is 0.28 — stay below it so status is unknown.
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

  it("caps chunks sent to the LLM and cited at maxChunks", async () => {
    const manyChunks = Array.from({ length: 12 }, (_, i) => ({
      ...RETURN_POLICY_CHUNK,
      id: `chunk-${i}`,
      locator: `offset:${i}-${i + 1}`,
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
    expect(result.citations).toHaveLength(8);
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
    });

    expect(result.status).toBe("partial");
    expect(result.leadForm).toBe(false);
    expect(result.citations.length).toBeGreaterThan(0);
    expect(complete).toHaveBeenCalledTimes(1);
  });
});
