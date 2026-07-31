import type { MessageLocale } from "./locale";

const EMAIL_ONLY_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;

/** True when the entire message is just an email address. */
export function isEmailOnlyMessage(message: string): boolean {
  return EMAIL_ONLY_RE.test(message.trim());
}

const LEAD_INTENT_RE =
  /(?:zbierz\s+(?:mnie\s+)?(?:jako\s+)?lead|zostaw(?:iam|ić)?\s+(?:kontakt|dane|mail|e-?mail)|popros[^\s]*\s+(?:mnie\s+)?o\s+(?:maila?|e-?mail|kontakt)|(?:żeby[sś]|zebys)\s+popros[^\s]*\s+(?:mnie\s+)?o\s+(?:maila?|e-?mail)|chc[ęe]\s+zostawi[cć]\s+(?:dane|kontakt|mail)|prosz[ęe]\s+o\s+kontakt|odeslijcie\s+si[eę]|collect\s+(?:my\s+)?lead|take\s+my\s+(?:email|contact)|leave\s+(?:my\s+)?(?:email|contact)|please\s+take\s+my\s+email)/iu;

/**
 * Visitor wants to be captured as a lead / leave contact — skip RAG and show the form.
 * Avoids product questions like "Czy macie lead scoring?".
 */
export function isLeadCaptureIntent(message: string): boolean {
  const trimmed = message.trim();
  if (!trimmed || trimmed.length > 200) return false;
  if (isEmailOnlyMessage(trimmed)) return true;
  if (/lead\s*scoring|generowan\w*\s+lead/i.test(trimmed)) return false;
  return LEAD_INTENT_RE.test(trimmed);
}

export function buildLeadCaptureReply(
  message: string,
  _defaultLocale: MessageLocale = "en"
): string {
  if (isEmailOnlyMessage(message)) {
    return "Thanks — confirm your details in the form below (you can paste the same email) and our team will follow up.";
  }
  return "Sure. Leave your contact in the form below and we’ll follow up with an answer.";
}
