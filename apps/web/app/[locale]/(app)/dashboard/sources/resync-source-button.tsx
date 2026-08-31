"use client";

import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";

export function ResyncSourceButton({
  agentId,
  sourceId,
}: {
  agentId: string;
  sourceId: string;
}) {
  const t = useTranslations("Dashboard.sources");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        className="rounded-lg border border-[var(--rule)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition hover:bg-[var(--paper-deep)] disabled:opacity-60"
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const res = await fetch(`/api/agents/${agentId}/sources/${sourceId}/resync`, {
              method: "POST",
            });
            if (!res.ok) {
              const data = (await res.json().catch(() => null)) as { error?: string } | null;
              setError(
                data?.error === "queue_unavailable"
                  ? t("resyncQueueError")
                  : data?.error === "already_running"
                    ? t("resyncRunning")
                    : t("resyncError")
              );
              return;
            }
            router.refresh();
          });
        }}
      >
        {pending ? t("resyncing") : t("resync")}
      </button>
      {error ? <p className="max-w-[14rem] text-right text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
