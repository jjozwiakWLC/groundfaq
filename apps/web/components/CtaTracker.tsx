"use client";

import { useEffect } from "react";
import { analyticsEvents } from "@/lib/analytics";

/** Delegates clicks on `[data-cta]` to a stable `cta_click` analytics event. */
export function CtaTracker() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const el = target.closest("[data-cta]");
      if (!(el instanceof HTMLElement)) return;
      const cta = el.dataset.cta?.trim();
      if (!cta) return;
      analyticsEvents.ctaClick(cta);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
