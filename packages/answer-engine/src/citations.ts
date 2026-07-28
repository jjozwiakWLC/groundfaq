export type CitationSourceChunk = {
  sourceId: string;
  title: string;
  locator: string;
  url?: string | null;
  excerpt: string;
};

export type Citation = {
  sourceId: string;
  title: string;
  locator: string;
  url?: string | null;
  excerpt: string;
};

export function buildCitations(chunks: CitationSourceChunk[]): Citation[] {
  const seen = new Set<string>();
  const out: Citation[] = [];
  for (const chunk of chunks) {
    const key = `${chunk.sourceId}::${chunk.locator}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const citation: Citation = {
      sourceId: chunk.sourceId,
      title: chunk.title,
      locator: chunk.locator,
      excerpt: chunk.excerpt,
    };
    if ("url" in chunk) citation.url = chunk.url;
    out.push(citation);
  }
  return out;
}
