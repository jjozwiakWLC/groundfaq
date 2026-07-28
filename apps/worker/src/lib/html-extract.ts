import * as cheerio from "cheerio";
import { resolveCrawlableLink } from "./crawl-links";

const NOISE_SELECTORS = "script, style, noscript, nav, footer, header, iframe, svg, form, template";

/** Extracts a title and a cleaned, whitespace-collapsed main-content string from an HTML page. */
export function extractMainText(html: string): { title: string; text: string } {
  const $ = cheerio.load(html);
  $(NOISE_SELECTORS).remove();

  const title = $("title").first().text().trim() || $("h1").first().text().trim() || "";

  // Prefer <main>/<article> when present — it's usually the actual content
  // vs. site chrome — and fall back to the whole (already-stripped) body.
  const root = $("main").first().length
    ? $("main").first()
    : $("article").first().length
      ? $("article").first()
      : $("body");

  const text = root.text().replace(/\s+/g, " ").trim();
  return { title, text };
}

/** Extracts same-host, crawlable page links from an HTML document. */
export function extractSameHostLinks(html: string, baseUrl: string): string[] {
  const $ = cheerio.load(html);
  const links = new Set<string>();

  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    const resolved = resolveCrawlableLink(href, baseUrl);
    if (resolved) links.add(resolved);
  });

  return [...links];
}
