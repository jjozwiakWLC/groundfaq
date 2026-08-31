import { and, asc, eq, sql } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { chunks, documents, sources } from "@groundfaq/db";
import { Link, redirect } from "@/i18n/routing";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";
import { StatusBadge } from "../../status-badge";
import { ResyncSourceButton } from "../resync-source-button";

type Props = {
  params: Promise<{ locale: string; sourceId: string }>;
};

export default async function SourceDetailPage({ params }: Props) {
  const { locale, sourceId } = await params;
  const t = await getTranslations("Dashboard.sources");
  const tStatus = await getTranslations("Dashboard.status");
  const ctx = await getDashboardContext();

  if (!ctx) {
    return redirect({ href: "/login", locale });
  }

  const [source] = await db
    .select()
    .from(sources)
    .where(
      and(
        eq(sources.id, sourceId),
        eq(sources.tenantId, ctx.tenantId),
        eq(sources.agentId, ctx.agentId)
      )
    )
    .limit(1);

  if (!source) {
    return redirect({ href: "/dashboard/sources", locale });
  }

  const pages = await db
    .select({
      id: documents.id,
      title: documents.title,
      url: documents.url,
      updatedAt: documents.updatedAt,
      chunkCount: sql<number>`count(${chunks.id})::int`,
    })
    .from(documents)
    .leftJoin(chunks, eq(chunks.documentId, documents.id))
    .where(
      and(
        eq(documents.sourceId, source.id),
        eq(documents.tenantId, ctx.tenantId),
        eq(documents.agentId, ctx.agentId)
      )
    )
    .groupBy(documents.id)
    .orderBy(asc(documents.url), asc(documents.title));

  const statusLabels = {
    pending: tStatus("pending"),
    crawling: tStatus("crawling"),
    ready: tStatus("ready"),
    error: tStatus("error"),
  };

  const canResync =
    source.type === "url" &&
    Boolean(source.url) &&
    (source.status === "ready" || source.status === "error");

  const seedLabel = source.url ?? source.filename ?? source.type;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/sources"
          className="text-sm font-medium text-[var(--muted)] transition hover:text-[var(--ink)]"
        >
          {t("backToList")}
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-semibold text-[var(--ink)]">
              {t("pagesTitle")}
            </h1>
            <p className="mt-1 truncate text-sm text-[var(--muted)]">{seedLabel}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {t("pagesCount", { count: pages.length })}
              {source.lastCrawledAt
                ? ` · ${t("lastCrawled")}: ${source.lastCrawledAt.toLocaleString(locale)}`
                : null}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={source.status} labels={statusLabels} />
            {canResync ? (
              <ResyncSourceButton agentId={ctx.agentId} sourceId={source.id} />
            ) : null}
          </div>
        </div>
        <p className="mt-2 text-sm text-[var(--muted)]">{t("pagesDescription")}</p>
      </div>

      {pages.length === 0 ? (
        <p className="rounded-lg border border-[var(--rule)] bg-[var(--surface)] px-4 py-6 text-sm text-[var(--muted)]">
          {source.status === "pending" || source.status === "crawling"
            ? t("pagesIndexing")
            : t("pagesEmpty")}
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[var(--rule)] bg-[var(--surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--rule)] bg-[var(--paper-deep)] text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3">{t("colTitle")}</th>
                <th className="px-4 py-3">{t("colUrl")}</th>
                <th className="hidden px-4 py-3 sm:table-cell">{t("colChunks")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pages.map((page) => (
                <tr key={page.id} className="align-top">
                  <td className="px-4 py-3 font-medium text-[var(--ink)]">{page.title}</td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {page.url ? (
                      <a
                        href={page.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-[var(--stamp)] hover:underline"
                      >
                        {page.url}
                      </a>
                    ) : (
                      <span className="text-[var(--muted)]">—</span>
                    )}
                  </td>
                  <td className="hidden px-4 py-3 text-[var(--muted)] sm:table-cell">
                    {page.chunkCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
