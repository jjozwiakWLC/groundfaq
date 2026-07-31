import {
  assessSufficiency,
  buildCitations,
  isCitationMode,
  isSourceRefusalAnswer,
  selectChunksForCitation,
  type AnswerStatus,
  type Citation,
  type CitationMode,
  type StrictMode,
  type SufficiencyReason,
} from "@groundfaq/answer-engine";
import type { LlmProvider } from "../llm/provider";
import { detectMessageLocale, type MessageLocale } from "./locale";
import { buildLeadCaptureReply, isLeadCaptureIntent } from "./lead-intent";
import { buildSmallTalkReply, isSmallTalk } from "./small-talk";

const PRODUCT_NAME = "GroundFAQ";

export const UNKNOWN_ANSWER_TEXT_BY_LOCALE = {
  en:
    "I don't have enough verified information in our knowledge base to answer that. " +
    "Try one of the topics below — or leave a contact if you'd rather hear from the team.",
} as const;

export const UNKNOWN_ANSWER_TEXT_NO_CHIPS_BY_LOCALE = {
  en:
    "I don't have enough verified information in our knowledge base to answer that. " +
    "Ask about something from our FAQ — or leave a contact if you'd rather hear from the team.",
} as const;

/** @deprecated Prefer locale-aware helper; kept for older tests importing the EN string. */
export const UNKNOWN_ANSWER_TEXT = UNKNOWN_ANSWER_TEXT_BY_LOCALE.en;

/** Neutral redirects when the agent has no custom suggested questions. */
export const UNKNOWN_GUIDANCE_FALLBACK: Record<MessageLocale, string[]> = {
  en: ["What services do you offer?", "How does collaboration work?", "How can I get a quote?"],
};

export function unknownAnswerTextFor(
  message: string,
  defaultLocale: MessageLocale = "en",
  options?: { hasGuidanceChips?: boolean }
): string {
  const locale = detectMessageLocale(message, defaultLocale);
  return options?.hasGuidanceChips === false
    ? UNKNOWN_ANSWER_TEXT_NO_CHIPS_BY_LOCALE[locale]
    : UNKNOWN_ANSWER_TEXT_BY_LOCALE[locale];
}

function guidanceQuestionsForUnknown(
  message: string,
  configured: string[] | null | undefined,
  defaultLocale: MessageLocale
): string[] {
  const locale = detectMessageLocale(message, defaultLocale);
  const cleaned = (configured ?? []).map((q) => q.trim()).filter(Boolean).slice(0, 5);
  if (cleaned.length > 0) return cleaned;
  return UNKNOWN_GUIDANCE_FALLBACK[locale];
}

function unknownResult(
  message: string,
  reason: SufficiencyReason,
  leadFormEnabled: boolean,
  suggestedQuestions: string[] | null | undefined,
  defaultLocale: MessageLocale
): GenerateAnswerResult {
  const guidance = guidanceQuestionsForUnknown(message, suggestedQuestions, defaultLocale);
  return {
    status: "unknown",
    reason,
    answer: unknownAnswerTextFor(message, defaultLocale, { hasGuidanceChips: guidance.length > 0 }),
    citations: [],
    leadForm: leadFormEnabled,
    usedChunkIds: [],
    suggestedQuestions: guidance,
  };
}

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
  /** When enabled, greetings skip RAG and return a conversational opener. */
  smallTalkEnabled?: boolean;
  suggestedQuestions?: string[] | null;
  citationMode?: CitationMode;
  /** When false, unknown/refusal turns do not request a lead form. Default true. */
  leadFormEnabled?: boolean;
  /** Fallback locale when the visitor message has no language signal (e.g. email-only). */
  defaultLocale?: MessageLocale;
};

export type GenerateAnswerResult = {
  /** Null for conversational small-talk / lead-intent turns (no evidence badge). */
  status: AnswerStatus | null;
  reason: SufficiencyReason | "small_talk" | "lead_intent";
  answer: string;
  citations: Citation[];
  leadForm: boolean;
  usedChunkIds: string[];
  suggestedQuestions?: string[];
};

const DEFAULT_MAX_CHUNKS = 8;
const MAX_CITATION_EXCERPT_CHARS = 320;

function buildSystemPrompt(): string {
  return [
    `You are ${PRODUCT_NAME}, an assistant that answers questions strictly from the sources provided below the question.`,
    "Answer ONLY using facts explicitly stated in the provided sources.",
    "Never invent prices, dates, policies, or any other detail not present in the sources.",
    "If the sources only partially cover the question, answer what they support and say what is uncertain.",
    "If the sources do not answer the question at all, reply with a short refusal that the sources do not contain that information — do not invent filler.",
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

function resolveCitationMode(value: CitationMode | undefined): CitationMode {
  return value && isCitationMode(value) ? value : "inline_collapsed";
}

/**
 * Orchestrates hybrid retrieval → sufficiency gate → grounded generation →
 * citations for a single chat turn.
 */
export async function generateAnswer(input: GenerateAnswerInput): Promise<GenerateAnswerResult> {
  const {
    message,
    strictMode,
    retrieve,
    provider,
    maxChunks = DEFAULT_MAX_CHUNKS,
    smallTalkEnabled = true,
    suggestedQuestions,
    leadFormEnabled = true,
    defaultLocale = "en",
  } = input;
  const citationMode = resolveCitationMode(input.citationMode);

  if (smallTalkEnabled && isSmallTalk(message)) {
    const reply = buildSmallTalkReply(message, suggestedQuestions);
    return {
      status: null,
      reason: "small_talk",
      answer: reply.answer,
      citations: [],
      leadForm: false,
      usedChunkIds: [],
      suggestedQuestions: reply.suggestedQuestions,
    };
  }

  if (leadFormEnabled && isLeadCaptureIntent(message)) {
    return {
      status: null,
      reason: "lead_intent",
      answer: buildLeadCaptureReply(message, defaultLocale),
      citations: [],
      leadForm: true,
      usedChunkIds: [],
    };
  }

  const chunks = await retrieve(message);

  const sufficiency = assessSufficiency({
    chunkScores: chunks.map((chunk) => chunk.score),
    strictMode,
  });

  if (sufficiency.status === "unknown") {
    return unknownResult(
      message,
      sufficiency.reason,
      leadFormEnabled,
      suggestedQuestions,
      defaultLocale
    );
  }

  const usedChunks = chunks.slice(0, maxChunks);

  const rawAnswer = await provider.complete({
    system: buildSystemPrompt(),
    user: buildUserPrompt(message, usedChunks),
  });
  const trimmed = rawAnswer.trim();
  if (!trimmed) {
    return unknownResult(
      message,
      "insufficient_evidence",
      leadFormEnabled,
      suggestedQuestions,
      defaultLocale
    );
  }

  if (isSourceRefusalAnswer(trimmed)) {
    return unknownResult(
      message,
      "insufficient_evidence",
      leadFormEnabled,
      suggestedQuestions,
      defaultLocale
    );
  }

  const citationChunks = selectChunksForCitation(usedChunks, { max: 2 });
  let citations = buildCitations(
    citationChunks.map((chunk) => ({
      sourceId: chunk.sourceId,
      title: chunk.title,
      locator: chunk.locator,
      url: chunk.url,
      excerpt: chunk.content.slice(0, MAX_CITATION_EXCERPT_CHARS),
    })),
    { max: 2 }
  );

  if (citationMode === "off") {
    citations = [];
  }

  let answer = trimmed;
  if (citationMode === "inline_collapsed" && citations.length > 0) {
    const markers = citations.map((_, i) => `[${i + 1}]`).join("");
    answer = `${trimmed} ${markers}`;
  }

  return {
    status: sufficiency.status,
    reason: sufficiency.reason,
    answer,
    citations,
    leadForm: false,
    usedChunkIds: usedChunks.map((chunk) => chunk.id),
  };
}
