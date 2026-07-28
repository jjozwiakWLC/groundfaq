import { and, desc, eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { sources } from "@groundfaq/db";
import { redirect } from "@/i18n/routing";
import { getDashboardContext } from "@/lib/dashboard-context";
import { db } from "@/lib/db";
import { StatusBadge } from "../status-badge";
import { AddUrlForm } from "./add-url-form";
import { UploadFileForm } from "./upload-file-form";

type Props = {
  params: Promise<{ locale: string }>;
};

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

  const statusLabels = {
    pending: tStatus("pending"),
    crawling: tStatus("crawling"),
    ready: tStatus("ready"),
    error: tStatus("error"),
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{t("title")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t("description")}</p>
      </div>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">{t("addUrl")}</h2>
        <AddUrlForm
          agentId={ctx.agentId}
          placeholder={t("urlPlaceholder")}
          submitLabel={t("addUrlSubmit")}
          errorLabel={t("addUrlError")}
        />
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <UploadFileForm
          agentId={ctx.agentId}
          label={t("uploadFile")}
          hint={t("uploadHint")}
          errorLabel={t("uploadError")}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">{t("listTitle")}</h2>
        {rows.length === 0 ? (
          <p className="text-sm text-slate-500">{t("empty")}</p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {rows.map((source) => (
              <li key={source.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {source.url ?? source.filename ?? source.type}
                  </p>
                  <p className="text-xs text-slate-500">
                    {source.type} · {source.createdAt.toLocaleDateString(locale)}
                  </p>
                  {source.errorMessage ? (
                    <p className="mt-1 text-xs text-red-600">{source.errorMessage}</p>
                  ) : null}
                </div>
                <StatusBadge status={source.status} labels={statusLabels} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
