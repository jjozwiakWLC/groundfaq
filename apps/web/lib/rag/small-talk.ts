import { detectMessageLocale } from "./locale";

export type SmallTalkLocale = "en";

const GREETING_RE =
  /^(?:hi|hello|hey|yo|howdy|hiya|elo|good\s+(?:morning|afternoon|evening)|siema(?:nko|sz)?|siemka|cze[sś][cć]|hej(?:ka)?|heja|witam|witaj|dzie[nń]\s+dobry|dobry\s+(?:dzie[nń]|wiecz[oó]r)|sto\s+lat)(?:[\s,!.?…]|👋|😊|🙂)*$/iu;

export const DEFAULT_SUGGESTED_QUESTIONS: Record<SmallTalkLocale, string[]> = {
  en: [
    "How long does shipping take?",
    "What is your return / warranty policy?",
    "What are your support hours?",
  ],
};

/** True for short greetings / small-talk openers — not factual questions. */
export function isSmallTalk(message: string): boolean {
  const trimmed = message.trim();
  if (!trimmed || trimmed.length > 64) return false;
  return GREETING_RE.test(trimmed);
}

export function detectSmallTalkLocale(message: string): SmallTalkLocale {
  return detectMessageLocale(message);
}

export function resolveSuggestedQuestions(
  configured: string[] | null | undefined,
  locale: SmallTalkLocale
): string[] {
  const cleaned = (configured ?? []).map((q) => q.trim()).filter(Boolean).slice(0, 5);
  if (cleaned.length > 0) return cleaned;
  return DEFAULT_SUGGESTED_QUESTIONS[locale];
}

export function buildSmallTalkReply(
  message: string,
  configuredQuestions?: string[] | null
): { answer: string; suggestedQuestions: string[]; locale: SmallTalkLocale } {
  const locale = detectSmallTalkLocale(message);
  const suggestedQuestions = resolveSuggestedQuestions(configuredQuestions, locale);

  const intro =
    "Hey! I only answer from your FAQ — with a citation. If it’s not in the sources, I’ll say so and collect your contact. What do you need?";
  const prompt = "Tap or type:";

  const answer =
    suggestedQuestions.length > 0
      ? `${intro}\n\n${prompt}\n${suggestedQuestions.map((q) => `• ${q}`).join("\n")}`
      : intro;

  return { answer, suggestedQuestions, locale };
}
