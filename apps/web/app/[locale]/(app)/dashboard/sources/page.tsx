import { and, desc, eq, sql } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { documents, sources } from "@groundfaq/db";
import { Link, redirect } from "@/i18n/routing";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";
import { StatusBadge } from "../status-badge";
import { AddUrlForm } from "./add-url-form";
import { UploadFileForm } from "./upload-file-form";
import { ResyncSourceButton } from "./resync-source-button";
import { SourcesAutoRefresh } from "./sources-auto-refresh";

type Props = {
  params: Promise<{ locale: string }>;
};

function humanizeSourceError(raw: string | null, t: (key: string) => string): string | null {
  if (!raw) return null;
  if (raw.startsWith("robots_disallow:")) return t("errorRobots");
  if (raw.startsWith("no_pages:")) return t("errorNoPages");
  if (raw.startsWith("no_text:")) return t("errorNoText");
  if (raw.includes("queue") || raw.includes("ECONNREFUSED")) return t("errorQueue");
  if (raw.includes("OPENAI") || raw.toLowerCase().includes("embedding")) return t("errorEmbed");
  return raw;
}

export default async function SourcesPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations("Dashboard.sources");
  const tStatus = await getTranslations("Dashboard.status");
  const ctx = await getDashboardContext();

  if (!ctx) {
    return redirect({ href: "/login", locale });
  }

  const rows = await db
    .select()
    .from(sources)
    .where(and(eq(sources.tenantId, ctx.tenantId), eq(sources.agentId, ctx.agentId)))
    .orderBy(desc(sources.createdAt));

  const counts =
    rows.length === 0
      ? []
      : await db
          .select({
            sourceId: documents.sourceId,
            pageCount: sql<number>`count(*)::int`,
          })
          .from(documents)
          .where(
            and(eq(documents.tenantId, ctx.tenantId), eq(documents.agentId, ctx.agentId))
          )
          .groupBy(documents.sourceId);

  const pageCountBySource = new Map(counts.map((c) => [c.sourceId, c.pageCount]));

  const statusLabels = {
    pending: tStatus("pending"),
    crawling: tStatus("crawling"),
    ready: tStatus("ready"),
    error: tStatus("error"),
  };

  const indexing = rows.some((s) => s.status === "pending" || s.status === "crawling");

  return (
    <div className="space-y-8">
      <SourcesAutoRefresh active={indexing} />
      <div>
        <h1 className="text-2xl font-semibold text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("description")}</p>
        {indexing ? (
          <p className="mt-2 text-xs text-amber-800">{t("indexingHint")}</p>
        ) : null}
      </div>

      <section className="space-y-4 rounded-lg border border-[var(--rule)] bg-[var(--surface)] p-6">
        <h2 className="text-lg font-semibold text-[var(--ink)]">{t("addUrl")}</h2>
        <AddUrlForm
          agentId={ctx.agentId}
          placeholder={t("urlPlaceholder")}
          submitLabel={t("addUrlSubmit")}
          errorLabel={t("addUrlError")}
        />
      </section>

      <section className="space-y-4 rounded-lg border border-[var(--rule)] bg-[var(--surface)] p-6">
        <UploadFileForm
          agentId={ctx.agentId}
          label={t("uploadFile")}
          hint={t("uploadHint")}
          errorLabel={t("uploadError")}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[var(--ink)]">{t("listTitle")}</h2>
        {rows.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">{t("empty")}</p>
        ) : (
          <ul className="divide-y divide-[var(--rule)] rounded-lg border border-[var(--rule)] bg-[var(--surface)]">
            {rows.map((source) => {
              const friendlyError = humanizeSourceError(source.errorMessage, t);
              const canResync =
                source.type === "url" &&
                Boolean(source.url) &&
                (source.status === "ready" || source.status === "error");
              const pageCount = pageCountBySource.get(source.id) ?? 0;
              return (
                <li
                  key={source.id}
                  className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--ink)]">
                      {source.url ?? source.filename ?? source.type}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {source.type === "qa" ? "Q&A" : source.type}
                      {` · ${t("pagesCount", { count: pageCount })}`}
                      {source.lastCrawledAt
                        ? ` · ${t("lastCrawled")}: ${source.lastCrawledAt.toLocaleString(locale)}`
                        : ` · ${source.createdAt.toLocaleDateString(locale)}`}
                    </p>
                    {friendlyError ? (
                      <p className="mt-1 text-xs text-red-600">{friendlyError}</p>
                    ) : null}
                    {pageCount > 0 || source.type === "url" ? (
                      <Link
                        href={`/dashboard/sources/${source.id}`}
                        className="mt-1.5 inline-block text-xs font-semibold text-[var(--stamp)] hover:underline"
                      >
                        {t("viewPages")}
                      </Link>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={source.status} labels={statusLabels} />
                    {canResync ? (
                      <ResyncSourceButton agentId={ctx.agentId} sourceId={source.id} />
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
