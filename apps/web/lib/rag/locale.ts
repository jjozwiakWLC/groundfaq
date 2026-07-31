/** Product is EN-only; type kept for call sites that pass a reply locale. */
export type MessageLocale = "en";

/**
 * Always English — Polish product locale was removed.
 * Kept as a function so call sites and tests stay stable.
 */
export function detectMessageLocale(
  _message: string,
  _fallback: MessageLocale = "en"
): MessageLocale {
  return "en";
}

/** Infer agent UI locale from welcome / suggested questions copy. */
export function inferLocaleFromTexts(
  _texts: Array<string | null | undefined>
): MessageLocale {
  return "en";
}
