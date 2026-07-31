# GroundFAQ Sales Landing — Design Spec

**Date:** 2026-07-29  
**Status:** Approved — implemented  
**Scope:** Replace MVP marketing placeholder at `/[locale]` with a conversion-focused sales landing. English is the source-of-truth copy; Polish follows at equal quality after EN ships (same structure).

## 1. Decisions locked in

| Topic | Decision |
| --- | --- |
| Goal | Strong sales page, not MVP placeholder |
| Primary CTA | Start free (`/register`) |
| Secondary CTA | Try live demo (`/demo` or in-hero widget) |
| Language | EN first; PL second (parity) |
| Visual direction | Clear B2B light: strong typography, teal/ink “evidence”, atmospheric background |
| Hero visual | Atmospheric full-bleed background **+** live widget as product proof |
| Page structure | Conversion narrative (approach 1) |

## 2. Product promise (copy spine)

> Answers only from your sources — with proof.

Supporting line: Connect your site and docs. GroundFAQ answers with citations, refuses to invent when unsure, and turns unknowns into leads.

Audience: service businesses with repetitive FAQ / lead questions.

Not: “Build a chatbot in two minutes.”

## 3. First viewport (hero)

One composition. Full-bleed atmosphere (soft light gradient / subtle texture — not flat white, not purple AI cliché).

**Allowed in hero:**
1. **GroundFAQ** as hero-level brand signal (must remain strongest text after removing nav)
2. One headline
3. One short supporting sentence
4. CTA group: **Start free** (primary) + **Try live demo** (secondary)
5. Live embeddable widget (demo `widgetKey`) as dominant product visual
6. Small AI disclosure near widget: “You’re chatting with AI”

**Forbidden in hero:** cards, stats strips, floating badges, pricing, feature grids, “trusted by” logos, schedule/metadata clutter.

**Layout:**
- Desktop: copy + CTAs left (~40–45%); widget right/lower as visual plane
- Mobile: brand → headline → support → CTAs → widget stacked; no side panel inset cards

**Nav:** logo (can match brand but must not be the only brand signal), Pricing, Demo, Sign in, Get started — quiet, does not overpower hero brand.

**Logged-in behavior:** keep current redirect to dashboard from `/` (landing is for visitors).

## 4. Below-fold sections

Each section: one purpose, one headline, one short sentence, minimal chrome.

1. **Problem** — Generic AI invents prices/terms; trust and leads suffer  
2. **How it works** — Linear 3-step flow (Add sources → Visitors ask → Cited answer or lead). Not card grid in the sense of decorative feature cards; steps can be typographic with dividers  
3. **Who it’s for** — Short list of service-business contexts (training, property, installers, events, B2B services) — text list, not icon row  
4. **Proof** — Still or live snippet of a *confirmed* answer with citation UI  
5. **Pricing strip** — Free / Starter / Growth summary + link to `/pricing` + Start free  
6. **Final CTA** — Restate promise + Start free / Try demo  

## 5. Motion

Ship 2–3 intentional motions:
1. Hero copy subtle fade/rise on load  
2. Widget enters with short delay after copy  
3. Primary CTA hover/focus transition  

No glow stacks, no endless ambient particle noise.

## 6. Visual system

- **CSS variables** for ink, paper, teal accent, muted text, borders  
- **Fonts:** expressive display + readable body (not Inter/Roboto/Arial/system default stack). Load via `next/font` (e.g. something like Fraunces or Newsreader for display + Source Serif/Instrument Sans alternatives — pick one display + one sans that feel precise B2B; avoid purple-gradient SaaS look)  
- **Color:** light atmospheric field; deep ink text; teal accent for evidence/citations/CTA secondary cues; primary CTA high-contrast ink button  
- **Atmosphere:** soft gradient and/or subtle paper/noise texture as background plane  
- Respect existing frontend design rules: brand-first, one job per section, no hero cards  

## 7. Technical integration

- Replace `apps/web/app/[locale]/(marketing)/page.tsx` and upgrade `layout.tsx` for new nav/atmosphere  
- Expand `messages/en.json` (`Marketing.home` + new section keys); update `pl.json` with full parity in same PR if feasible, else EN complete + PL strings in follow-up within same effort if short  
- Embed demo widget using existing `widget.js` + `NEXT_PUBLIC_DEMO_WIDGET_KEY` / `wk_demo_groundfaq`  
- Keep `/pricing` and `/demo` pages; restyle lightly so they don’t clash with new home  
- Responsive: test mobile + desktop  
- Accessibility: focus states, contrast, widget disclosure visible  

## 8. Out of scope

- Full redesign of app dashboard  
- Stripe checkout wiring  
- Case study CMS / blog  
- Video production  
- New brand rename (still GroundFAQ)  

## 9. Success criteria

- Visitor sees a page that could not be mistaken for a generic AI chatbot template after removing nav  
- Primary path to `/register` is obvious within first viewport  
- Live demo works in hero without breaking layout on mobile  
- Lighthouse-ish sanity: no layout shift from font/widget that breaks CTA  
- EN copy complete; PL available at least for hero + nav (full parity preferred)

## 10. Implementation note

After this spec is approved, implement directly on `feature/groundfaq-plan-a` (or short follow-up commit series). Prefer shipping the landing as a focused change set without expanding Plan B product features.
