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

export type BuildCitationsOptions = {
  /** Max citations to return after dedupe. Default: unlimited. */
  max?: number;
};

function normalizeCitationUrl(url: string): string {
  try {
    const u = new URL(url);
    u.hash = "";
    let path = u.pathname;
    if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
    u.pathname = path;
    return u.toString();
  } catch {
    return url.trim().replace(/\/$/, "");
  }
}

export function buildCitations(
  chunks: CitationSourceChunk[],
  options: BuildCitationsOptions = {}
): Citation[] {
  const max = options.max ?? Number.POSITIVE_INFINITY;
  const seen = new Set<string>();
  const out: Citation[] = [];

  for (const chunk of chunks) {
    const key =
      chunk.url != null && String(chunk.url).trim() !== ""
        ? `url::${normalizeCitationUrl(String(chunk.url))}`
        : `${chunk.sourceId}::${chunk.locator}`;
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
    if (out.length >= max) break;
  }

  return out;
}
