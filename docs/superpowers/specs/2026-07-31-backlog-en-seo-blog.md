# Backlog — EN-only, SEO copy, blog quality

**Date:** 2026-07-31  
**Status:** Done (2026-07-31) — B1 EN-only + B2/B3 content rewrite shipped  
**Priority after:** Sprint A (checkout + onboarding + crawl caps)

## B1 — EN-only (drop PL)

- [x] Remove `pl` from next-intl locales; 308 redirect `/pl/*` → `/en/*`.
- [x] Delete `messages/pl.json` and LocaleSwitcher.
- [x] Widget/agent `languages` default to `["en"]`; RAG/widget UI EN-only.
- [x] Payload + CMS seed EN-only.
- Sitemap / hreflang still N/A (add when sitemap ships).

## B2 — Marketing copy + SEO (master-level)

- Rewrite home, features, how-it-works, pricing, demo, about, contact, security in EN only.
- SEO: unique title/description per page, H1 discipline, internal links, FAQ schema where useful, OG tags.
- Ads-aligned CTAs; honest Free limits; no filler sections.
- Payload CMS remains source of truth for page copy after rewrite.

## B3 — Blog as a product

- Minimum viable article quality bar: clear intent, outline, proof, CTA; no thin posts.
- Technical: Article JSON-LD, TOC (anchored headings), reading time, related posts, proper meta.
- Replace/remove the existing 2 weak posts; ship 3–5 cornerstone pieces (e.g. grounded FAQ vs chatbots, lead capture from unknowns, citation UX).
- Editorial checklist before publish.

## Out of this backlog

- Checkout / onboarding / crawl caps → separate sprint A design.
- GTM/GA4 + Stripe webhook prod wiring → deploy checklist (item 1).
