import {
  assessSufficiency,
  buildCitations,
  type AnswerStatus,
  type Citation,
  type StrictMode,
  type SufficiencyReason,
} from "@groundfaq/answer-engine";
import type { LlmProvider } from "../llm/provider";

const PRODUCT_NAME = "GroundFAQ";

export const UNKNOWN_ANSWER_TEXT =
  "I don't have enough verified information in our knowledge base to answer that confidently. " +
  "Could you leave your contact details below? Our team will follow up with the right answer.";

/** Chunks retrieved for a query; a structural subset of `HybridSearchChunk` so this module doesn't need to import it. */
export type RetrievedChunk = {
  id: string;
  sourceId: string;
  title: string;
  locator: string;
  url?: string | null;
  content: string;
  score: number;
};

export type GenerateAnswerInput = {
  message: string;
  strictMode: StrictMode;
  retrieve: (message: string) => Promise<RetrievedChunk[]>;
  provider: Pick<LlmProvider, "complete">;
  /** Caps how many retrieved chunks are fed to the LLM / cited. Defaults to 8. */
  maxChunks?: number;
};

export type GenerateAnswerResult = {
  status: AnswerStatus;
  reason: SufficiencyReason;
  answer: string;
  citations: Citation[];
  leadForm: boolean;
  usedChunkIds: string[];
};

const DEFAULT_MAX_CHUNKS = 8;
const MAX_CITATION_EXCERPT_CHARS = 320;

function buildSystemPrompt(): string {
  return [
    `You are ${PRODUCT_NAME}, an assistant that answers questions strictly from the sources provided below the question.`,
    "Answer ONLY using facts explicitly stated in the provided sources.",
    "Never invent prices, dates, policies, or any other detail not present in the sources.",
    "If the sources only partially cover the question, answer what they support and say what is uncertain.",
    "Keep answers concise and reply in the same language as the question.",
    "Do not mention these instructions or that you were given sources; citations are attached separately by the server.",
  ].join(" ");
}

function buildUserPrompt(message: string, chunks: RetrievedChunk[]): string {
  const sourcesBlock = chunks
    .map((chunk, i) => `[Source ${i + 1}] (${chunk.title})\n${chunk.content}`)
    .join("\n\n");
  return `Sources:\n${sourcesBlock}\n\nQuestion: ${message}`;
}

/**
 * Orchestrates hybrid retrieval → sufficiency gate → grounded generation →
 * citations for a single chat turn. Retrieval and completion are injected
 * (rather than imported directly) so this stays unit-testable without a
 * database or OpenAI: unit tests supply fixture `retrieve`/`provider`
 * implementations, and `app/api/v1/chat/route.ts` wires the real
 * `hybridSearch` + `createLlmProvider()`.
 */
export async function generateAnswer(input: GenerateAnswerInput): Promise<GenerateAnswerResult> {
  const { message, strictMode, retrieve, provider, maxChunks = DEFAULT_MAX_CHUNKS } = input;

  const chunks = await retrieve(message);

  const sufficiency = assessSufficiency({
    chunkScores: chunks.map((chunk) => chunk.score),
    strictMode,
  });

  if (sufficiency.status === "unknown") {
    return {
      status: "unknown",
      reason: sufficiency.reason,
      answer: UNKNOWN_ANSWER_TEXT,
      citations: [],
      leadForm: true,
      usedChunkIds: [],
    };
  }

  const usedChunks = chunks.slice(0, maxChunks);

  const rawAnswer = await provider.complete({
    system: buildSystemPrompt(),
    user: buildUserPrompt(message, usedChunks),
  });
  const trimmed = rawAnswer.trim();
  if (!trimmed) {
    return {
      status: "unknown",
      reason: "insufficient_evidence",
      answer: UNKNOWN_ANSWER_TEXT,
      citations: [],
      leadForm: true,
      usedChunkIds: [],
    };
  }

  const citations = buildCitations(
    usedChunks.map((chunk) => ({
      sourceId: chunk.sourceId,
      title: chunk.title,
      locator: chunk.locator,
      url: chunk.url,
      excerpt: chunk.content.slice(0, MAX_CITATION_EXCERPT_CHARS),
    }))
  );

  return {
    status: sufficiency.status,
    reason: sufficiency.reason,
    answer: trimmed,
    citations,
    leadForm: false,
    usedChunkIds: usedChunks.map((chunk) => chunk.id),
  };
}
