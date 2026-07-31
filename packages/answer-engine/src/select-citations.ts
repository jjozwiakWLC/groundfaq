/**
 * Pick the strongest retrieved chunks for citation display.
 * Always keeps the top score; adds a second only when close enough in score.
 */
export function selectChunksForCitation<T extends { score: number }>(
  chunks: T[],
  options: { max?: number; relativeThreshold?: number } = {}
): T[] {
  const max = options.max ?? 2;
  const relativeThreshold = options.relativeThreshold ?? 0.85;
  if (chunks.length === 0 || max <= 0) return [];

  const sorted = [...chunks].sort((a, b) => b.score - a.score);
  const top = sorted[0]!;
  const selected: T[] = [top];

  for (let i = 1; i < sorted.length && selected.length < max; i++) {
    const chunk = sorted[i]!;
    if (chunk.score >= top.score * relativeThreshold) {
      selected.push(chunk);
    } else {
      break;
    }
  }

  return selected;
}
