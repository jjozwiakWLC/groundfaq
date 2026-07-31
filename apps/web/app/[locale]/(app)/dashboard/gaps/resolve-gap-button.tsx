"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { resolveKnowledgeGap } from "@/lib/actions/resolve-gap";

export function ResolveGapButton({ gapId }: { gapId: string }) {
  const t = useTranslations("Dashboard.gaps");
  const locale = useLocale();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--bg)] disabled:opacity-60"
      onClick={() => {
        startTransition(async () => {
          await resolveKnowledgeGap(gapId, locale);
        });
      }}
    >
      {pending ? t("resolving") : t("resolve")}
    </button>
  );
}
