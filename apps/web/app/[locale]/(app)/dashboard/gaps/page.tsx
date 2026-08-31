import { and, desc, eq, isNotNull, isNull } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { knowledgeGaps } from "@groundfaq/db";
import { Link, redirect } from "@/i18n/routing";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";
import { GapAnswerPanel } from "./gap-answer-panel";
import { ResolveGapButton } from "./resolve-gap-button";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
};

function sampleList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((q): q is string => typeof q === "string");
}

export default async function GapsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { tab } = await searchParams;
  const showResolved = tab === "resolved";
  const t = await getTranslations("Dashboard.gaps");
  const ctx = await getDashboardContext();

  if (!ctx) {
    return redirect({ href: "/login", locale });
  }

  const rows = await db
    .select()
    .from(knowledgeGaps)
    .where(
      and(
        eq(knowledgeGaps.tenantId, ctx.tenantId),
        eq(knowledgeGaps.agentId, ctx.agentId),
        showResolved ? isNotNull(knowledgeGaps.resolvedAt) : isNull(knowledgeGaps.resolvedAt)
      )
    )
    .orderBy(desc(knowledgeGaps.count), desc(knowledgeGaps.updatedAt))
    .limit(100);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-5 sm:px-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]">
          {t("title")}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--muted)]">{t("description")}</p>
        <p className="mt-3 text-xs font-medium text-[var(--stamp)]">{t("salesHint")}</p>
      </div>

      <div className="flex gap-2">
        <Link
          href="/dashboard/gaps"
          className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
            !showResolved
              ? "bg-[var(--ink)] text-white"
              : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
          }`}
        >
          {t("open")}
          {!showResolved ? ` (${rows.length})` : ""}
        </Link>
        <Link
          href="/dashboard/gaps?tab=resolved"
          className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
            showResolved
              ? "bg-[var(--ink)] text-white"
              : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
          }`}
        >
          {t("resolved")}
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-10 text-center">
          <p className="text-sm font-medium text-[var(--ink)]">
            {showResolved ? t("emptyResolved") : t("emptyOpen")}
          </p>
          {!showResolved ? (
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">{t("emptyOpenHint")}</p>
          ) : null}
          <Link
            href="/dashboard/sources"
            className="mt-4 inline-flex rounded-full bg-[var(--stamp)] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
          >
            {t("addSource")}
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((gap) => {
            const samples = sampleList(gap.sampleQuestions);
            const title = samples[samples.length - 1] ?? gap.intentKey;
            return (
              <li
                key={gap.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--stamp)]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--stamp)]">
                        {t("count", { count: gap.count })}
                      </span>
                      <span className="text-xs text-[var(--muted)]">
                        {t("updated")}: {gap.updatedAt.toLocaleString(locale)}
                      </span>
                    </div>
                    <p className="mt-2 text-base font-semibold text-[var(--ink)]">{title}</p>
                    {samples.length > 1 ? (
                      <ul className="mt-2 space-y-1 text-sm text-[var(--muted)]">
                        {samples.slice(0, -1).map((q) => (
                          <li key={q}>· {q}</li>
                        ))}
                      </ul>
                    ) : null}
                    {gap.resolvedAt ? (
                      <p className="mt-2 text-xs text-emerald-700">
                        {t("resolvedAt")}: {gap.resolvedAt.toLocaleString(locale)}
                      </p>
                    ) : null}
                    {!showResolved ? <GapAnswerPanel gapId={gap.id} /> : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/dashboard/sources"
                      className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--bg)]"
                    >
                      {t("addSource")}
                    </Link>
                    {!showResolved ? <ResolveGapButton gapId={gap.id} /> : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
