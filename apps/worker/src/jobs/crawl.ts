import { fetchPage } from "../lib/http";
import { extractMainText, extractSameHostLinks } from "../lib/html-extract";
import { normalizeUrl } from "../lib/crawl-links";
import { tryFetchSitemapUrls } from "../lib/sitemap";
import { ingestDocument } from "../lib/ingest-document";
import { enqueueEmbedJob } from "../lib/enqueue-embed";
import {
  finalizeSourceIfFullyEmbedded,
  markJobCompleted,
  markJobFailed,
  markJobRunning,
  markSourceCrawled,
  setSourceStatus,
} from "../lib/jobs-tracking";
import { assertUrlAllowed } from "../lib/ssrf";
import {
  assertJobContext,
  tenancyScope,
} from "../lib/validate-job-context";
import { fetchRobotsRules, filterUrlsByRobots, isPathAllowedByRobots } from "../lib/robots";

export type CrawlJobData = {
  jobId: string;
  sourceId: string;
  agentId: string;
  tenantId: string;
  url: string;
  /** Plan-aware page cap from the web app; defaults to 40 for older jobs. */
  maxPages?: number;
};

export type CrawlResult = { pagesCrawled: number; documentsIngested: number };

const DEFAULT_MAX_PAGES = 40;
const MAX_DEPTH = 2;

type DiscoveredPage = { url: string; html?: string };

/**
 * Runs a single crawl job: robots.txt → sitemap or BFS (capped), extract + chunk,
 * enqueue embeds.
 */
export async function runCrawl(data: CrawlJobData): Promise<CrawlResult> {
  const { jobId, sourceId, agentId, tenantId, url } = data;
  const scope = tenancyScope(tenantId, agentId);

  try {
    await assertJobContext({ jobId, tenantId, agentId, type: "crawl", sourceId });
    assertUrlAllowed(url);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await markJobFailed(jobId, message, scope);
    await setSourceStatus(sourceId, "error", scope, message);
    throw err;
  }

  await markJobRunning(jobId, scope);
  await setSourceStatus(sourceId, "crawling", scope);

  try {
    const startPath = new URL(url).pathname || "/";
    const robots = await fetchRobotsRules(new URL(url).origin);
    if (!isPathAllowedByRobots(startPath, robots)) {
      throw new Error(
        `robots_disallow: Starting URL is blocked by robots.txt (${startPath}). Remove the Disallow rule or pick another page.`
      );
    }

    const maxPages =
      typeof data.maxPages === "number" && data.maxPages > 0
        ? Math.floor(data.maxPages)
        : DEFAULT_MAX_PAGES;

    const pages = await discoverPages(url, robots, maxPages);
    if (pages.length === 0) {
      throw new Error(
        `no_pages: No crawlable pages found from ${url}. Check the URL, robots.txt, or that the site returns HTML.`
      );
    }

    let pagesCrawled = 0;
    let documentsIngested = 0;
    const embeddableDocumentIds: string[] = [];

    for (const discovered of pages) {
      const html = discovered.html ?? (await fetchPage(discovered.url))?.html;
      if (!html) continue;
      pagesCrawled += 1;

      const { title, text } = extractMainText(html);
      if (!text || text.length < 20) continue;

      const result = await ingestDocument({
        tenantId,
        agentId,
        sourceId,
        title: title || discovered.url,
        url: discovered.url,
        text,
      });

      if (result) {
        documentsIngested += 1;
        if (result.isNew && result.chunkCount > 0) {
          embeddableDocumentIds.push(result.documentId);
        }
      }
    }

    if (documentsIngested === 0) {
      throw new Error(
        "no_text: Crawl found pages but none had enough extractable text (JS-heavy site or empty main content)."
      );
    }

    await markSourceCrawled(sourceId, scope);

    for (const documentId of embeddableDocumentIds) {
      await enqueueEmbedJob({ tenantId, agentId, sourceId, documentId });
    }

    if (embeddableDocumentIds.length === 0) {
      await finalizeSourceIfFullyEmbedded(sourceId, scope);
    }

    await markJobCompleted(jobId, scope);
    return { pagesCrawled, documentsIngested };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await markJobFailed(jobId, message, scope);
    await setSourceStatus(sourceId, "error", scope, message);
    throw err;
  }
}

async function discoverPages(
  startUrl: string,
  robots: Awaited<ReturnType<typeof fetchRobotsRules>>,
  maxPages: number
): Promise<DiscoveredPage[]> {
  const origin = new URL(startUrl).origin;

  const sitemapUrls = await tryFetchSitemapUrls(origin);
  if (sitemapUrls.length > 0) {
    return filterUrlsByRobots(sitemapUrls, robots)
      .slice(0, maxPages)
      .map((pageUrl) => ({ url: pageUrl }));
  }

  return bfsDiscover(startUrl, robots, maxPages);
}

async function bfsDiscover(
  startUrl: string,
  robots: Awaited<ReturnType<typeof fetchRobotsRules>>,
  maxPages: number
): Promise<DiscoveredPage[]> {
  const visited = new Set<string>();
  const queue: { url: string; depth: number }[] = [{ url: normalizeUrl(startUrl), depth: 0 }];
  const results: DiscoveredPage[] = [];

  while (queue.length > 0 && results.length < maxPages) {
    const next = queue.shift();
    if (!next) break;
    const { url, depth } = next;
    if (visited.has(url)) continue;
    visited.add(url);

    try {
      const path = new URL(url).pathname || "/";
      if (!isPathAllowedByRobots(path, robots)) continue;
    } catch {
      continue;
    }

    const page = await fetchPage(url);
    if (!page) continue;
    results.push({ url, html: page.html });

    if (depth < MAX_DEPTH && results.length < maxPages) {
      const links = extractSameHostLinks(page.html, url).filter((link) => {
        try {
          return isPathAllowedByRobots(new URL(link).pathname || "/", robots);
        } catch {
          return false;
        }
      });
      for (const link of links) {
        if (!visited.has(link)) {
          queue.push({ url: link, depth: depth + 1 });
        }
      }
    }
  }

  return results;
}
