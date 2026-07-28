import * as cheerio from "cheerio";
import { fetchWithTimeout } from "./http";
import { isSameHost } from "./crawl-links";

/**
 * Best-effort `sitemap.xml` lookup: only handles a flat `<urlset>` sitemap
 * (the common case for small marketing/support sites). Sitemap *index* files
 * (a sitemap of sitemaps) are intentionally not expanded for v1 — callers
 * should fall back to the BFS crawl when this returns an empty list.
 */
export async function tryFetchSitemapUrls(origin: string): Promise<string[]> {
  try {
    const res = await fetchWithTimeout(`${origin}/sitemap.xml`);
    if (!res || !res.ok) return [];

    const xml = await res.text();
    const $ = cheerio.load(xml, { xmlMode: true });

    return $("url > loc")
      .map((_, el) => $(el).text().trim())
      .get()
      .filter((loc) => loc.length > 0 && isSameHost(loc, origin));
  } catch {
    return [];
  }
}
