const REFUSAL_RE =
  /(?:nie\s+mog[ęe]\s+(?:udzieli[cć]|poda[cć]|znale[zź][cć])|nie\s+ma\s+(?:wystarczaj[ąa]cych\s+)?(?:(?:żadnych\s+)?informacji|danych)|brak\s+(?:wystarczaj[ąa]cych\s+)?informacji|nie\s+znajduj[ęe]\s+(?:tego|informacji)|nie\s+zawieraj[ąa]|[zź]r[oó]d[łl]a?\s+nie\s+zawier|nie\s+jest\s+(?:on|ona|to)\s+zawart\w*\s+w\s+(?:dostarczonych\s+)?[zź]r[oó]d[łl]|not\s+(?:mentioned|found|present)\s+in\s+(?:the\s+)?sources|no\s+information\s+(?:about|on|in)|don['’]t\s+have\s+enough\s+(?:verified\s+)?information|sources?\s+do\s+not\s+(?:mention|contain|include)|cannot\s+find\s+(?:this|that|any)\s+in\s+(?:the\s+)?sources|can['’]?t\s+(?:provide|give)\s+information)/iu;

/** True when the model answer is a “not in the provided sources” refusal. */
export function isSourceRefusalAnswer(answer: string): boolean {
  const trimmed = answer.trim();
  if (!trimmed) return true;
  return REFUSAL_RE.test(trimmed);
}
