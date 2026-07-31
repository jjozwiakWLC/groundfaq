"use client";

import { useRouter } from "@/i18n/routing";
import { useEffect, useRef } from "react";

/** After Stripe Checkout redirect, sync plan from session_id (no webhook needed). */
export function BillingSync({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const ran = useRef(false);

  useEffect(() => {
    if (!sessionId || ran.current) return;
    ran.current = true;

    void (async () => {
      try {
        await fetch("/api/billing/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
      } finally {
        router.replace("/dashboard?billing=success");
        router.refresh();
      }
    })();
  }, [sessionId, router]);

  return null;
}
