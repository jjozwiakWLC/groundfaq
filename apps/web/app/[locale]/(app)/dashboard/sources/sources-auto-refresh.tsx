"use client";

import { useRouter } from "@/i18n/routing";
import { useEffect } from "react";

/** Soft-poll while sources are indexing so status flips without manual refresh. */
export function SourcesAutoRefresh({ active }: { active: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      router.refresh();
    }, 4000);
    return () => window.clearInterval(id);
  }, [active, router]);

  return null;
}
