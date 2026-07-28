export type Chunk = { content: string; start: number; end: number };

export function chunkText(
  text: string,
  opts: { maxChars: number; overlap: number }
): Chunk[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const { maxChars, overlap } = opts;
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
