export type Chunk = { content: string; start: number; end: number };

/** Offsets refer to whitespace-collapsed text, not the original document. */
export function chunkText(
  text: string,
  opts: { maxChars: number; overlap: number }
): Chunk[] {
  const { maxChars, overlap } = opts;
  if (maxChars <= 0) {
    throw new Error("maxChars must be > 0");
  }
  if (overlap < 0 || overlap >= maxChars) {
    throw new Error("overlap must be >= 0 and < maxChars");
  }

  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const out: Chunk[] = [];
  let start = 0;
  while (start < cleaned.length) {
    const end = Math.min(cleaned.length, start + maxChars);
    out.push({ content: cleaned.slice(start, end), start, end });
    if (end === cleaned.length) break;
    start = Math.max(0, end - overlap);
  }
  return out;
}
