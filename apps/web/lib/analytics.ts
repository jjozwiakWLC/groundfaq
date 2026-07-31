/**
 * Analytics helper – dataLayer (GTM) + gtag (GA4).
 * Set NEXT_PUBLIC_GTM_ID and/or NEXT_PUBLIC_GA_MEASUREMENT_ID for GroundFAQ
 * (do not reuse another product's container).
 */

type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, params: EventParams = {}): void {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...params });

  if (typeof window.gtag === "function") {
    window.gtag("event", name, params);
  }
}

/** Stable conversion event names for Ads / GA4 key events. */
export const analyticsEvents = {
  ctaClick: (cta: string) => trackEvent("cta_click", { cta_id: cta }),
  registerSubmit: () => trackEvent("sign_up", { method: "credentials" }),
  loginSubmit: () => trackEvent("login", { method: "credentials" }),
  checkoutStart: (plan: string) => trackEvent("begin_checkout", { plan }),
  billingSuccess: (plan?: string) => trackEvent("purchase", { plan }),
};
