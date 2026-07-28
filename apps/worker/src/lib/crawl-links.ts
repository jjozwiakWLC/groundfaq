// Pure URL helpers for the crawl BFS: no network/IO so they're easy to unit
// test in isolation (see crawl-links.test.ts).

const NON_PAGE_EXTENSIONS =
  /\.(pdf|jpe?g|png|gif|svg|webp|bmp|ico|css|js|mjs|json|xml|zip|rar|7z|gz|tar|mp4|mp3|wav|avi|mov|woff2?|ttf|eot|docx?|xlsx?|pptx?)$/i;

export function isSameHost(candidateUrl: string, baseUrl: string): boolean {
  try {
    return new URL(candidateUrl).hostname === new URL(baseUrl).hostname;
  } catch {
    return false;
  }
}

/** Drops the fragment and a single trailing slash so visited-set dedup works. */
export function normalizeUrl(rawUrl: string): string {
  const url = new URL(rawUrl);
  url.hash = "";
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.slice(0, -1);
  }
  return url.toString();
}

/**
 * Resolves `href` (possibly relative) against `baseUrl` and returns a
 * normalized absolute URL only if it's a same-host, crawlable HTML-ish page
 * (http/https, not a static asset). Returns null otherwise.
 */
export function resolveCrawlableLink(href: string, baseUrl: string): string | null {
  let absolute: URL;
  try {
    absolute = new URL(href, baseUrl);
  } catch {
    return null;
  }

  if (absolute.protocol !== "http:" && absolute.protocol !== "https:") return null;
  if (!isSameHost(absolute.toString(), baseUrl)) return null;
  if (NON_PAGE_EXTENSIONS.test(absolute.pathname)) return null;

  return normalizeUrl(absolute.toString());
}
