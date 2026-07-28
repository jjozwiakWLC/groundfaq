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

export type CrawlJobData = {
  jobId: string;
  sourceId: string;
  agentId: string;
  tenantId: string;
  url: string;
};

export type CrawlResult = { pagesCrawled: number; documentsIngested: number };

// v1 crawl limits: MVP scope, not yet plan-tiered (see plan doc Task 5).
const MAX_PAGES = 25;
const MAX_DEPTH = 2;

type DiscoveredPage = { url: string; html?: string };

/**
 * Runs a single crawl job end-to-end: discover pages (sitemap.xml, else a
 * same-host BFS capped at MAX_PAGES/MAX_DEPTH), extract + chunk each page's
 * main text, and enqueue an embed job per newly-ingested document.
 *
 * NOTE: robots.txt is intentionally NOT consulted in v1 — documented as a
 * known gap in apps/worker/README.md; revisit before crawling third-party
 * domains at any real scale.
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
    const pages = await discoverPages(url);
    if (pages.length === 0) {
      throw new Error(`No crawlable pages found starting from ${url}`);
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
      throw new Error("Crawl found pages but none contained extractable text");
    }

    await markSourceCrawled(sourceId, scope);

    for (const documentId of embeddableDocumentIds) {
      await enqueueEmbedJob({ tenantId, agentId, sourceId, documentId });
    }

    if (embeddableDocumentIds.length === 0) {
      // Nothing new to embed (e.g. re-crawl with unchanged content) — flip
      // to `ready` immediately if every chunk already has an embedding.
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

async function discoverPages(startUrl: string): Promise<DiscoveredPage[]> {
  const origin = new URL(startUrl).origin;

  const sitemapUrls = await tryFetchSitemapUrls(origin);
  if (sitemapUrls.length > 0) {
    return sitemapUrls.slice(0, MAX_PAGES).map((pageUrl) => ({ url: pageUrl }));
  }

  return bfsDiscover(startUrl);
}

async function bfsDiscover(startUrl: string): Promise<DiscoveredPage[]> {
  const visited = new Set<string>();
  const queue: { url: string; depth: number }[] = [{ url: normalizeUrl(startUrl), depth: 0 }];
  const results: DiscoveredPage[] = [];

  while (queue.length > 0 && results.length < MAX_PAGES) {
    const next = queue.shift();
    if (!next) break;
    const { url, depth } = next;
    if (visited.has(url)) continue;
    visited.add(url);

    const page = await fetchPage(url);
    if (!page) continue;
    results.push({ url, html: page.html });

    if (depth < MAX_DEPTH && results.length < MAX_PAGES) {
      const links = extractSameHostLinks(page.html, url);
      for (const link of links) {
        if (!visited.has(link)) {
          queue.push({ url: link, depth: depth + 1 });
        }
      }
    }
  }

  return results;
}
