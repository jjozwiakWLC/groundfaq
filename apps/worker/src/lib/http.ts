export const CRAWL_USER_AGENT = "GroundFAQBot/0.1 (+https://groundfaq.example/bot)";
const FETCH_TIMEOUT_MS = 10_000;
const MAX_CONTENT_BYTES = 5 * 1024 * 1024; // 5MB guard against huge pages/sitemaps

export async function fetchWithTimeout(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "User-Agent": CRAWL_USER_AGENT },
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches a page and returns its HTML if the response looks like a crawlable
 * HTML document. Robots.txt is intentionally NOT consulted here — v1 skips
 * robots-awareness for the MVP crawl (see apps/worker/README.md) and this
 * should be revisited before crawling third-party domains at scale.
 */
export async function fetchPage(url: string): Promise<{ html: string } | null> {
  const res = await fetchWithTimeout(url);
  if (!res || !res.ok) return null;

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType && !contentType.includes("html") && !contentType.includes("xml")) {
    return null;
  }

  const contentLength = Number(res.headers.get("content-length") ?? 0);
  if (contentLength > MAX_CONTENT_BYTES) return null;

  const html = await res.text();
  if (html.length > MAX_CONTENT_BYTES) return null;

  return { html };
}
