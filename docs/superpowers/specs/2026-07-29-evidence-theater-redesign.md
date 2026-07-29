# GroundFAQ Evidence Theater Redesign — Design Spec

**Date:** 2026-07-29  
**Status:** Approved in brainstorm — awaiting user review of this file  
**Supersedes (visual):** `2026-07-29-sales-landing-design.md` visual system; product promise and conversion narrative remain  
**Scope:** Marketing home, pricing, demo, plus auth (login/register)

## 1. Decisions locked in

| Topic | Decision |
| --- | --- |
| Approach | **Evidence theater** (approach 2) — product-led dark hero + light narrative below; curated fireworks, not template dump |
| Vibe | Product theater + dark premium |
| Surface split | **Dark hero**, lighter sections below |
| Accent | Electric lime / chartreuse (`#c8f542`) for CTA, confirmed, focus |
| Motion | Full fireworks — Spotlight, beams/grid, BorderBeam/shimmer on chat stage, kinetic brand, scroll reveals; `prefers-reduced-motion` respected |
| Pages | Home + pricing + demo + login + register |
| Primary CTA | Start free → `/register` |
| Secondary CTA | Try live demo → `/demo` (hero also has live chat) |
| i18n | EN source of truth; PL parity |
| Stack additions | shadcn/ui + `motion` + selected Aceternity/Magic copy-paste blocks; no Three.js on v1 |
| Live demo | Real `/api/v1/chat` with `wk_demo_groundfaq` (unchanged API) |

## 2. Product promise (unchanged spine)

> Answers only from your sources — with proof.

Supporting line: Connect your site and docs. GroundFAQ answers with citations, refuses to invent when unsure, and turns unknowns into leads.

Not: “Build a chatbot in two minutes.”

Audience: service businesses with repetitive FAQ / lead questions.

## 3. Visual system

### Tokens

| Token | Value / role |
| --- | --- |
| `--bg-dark` | `#07080a` — hero / auth shell |
| `--surface-dark` | `#111318` — chat stage, elevated dark panels |
| `--bg-light` | `#f6f7f4` — below-fold paper |
| `--ink` | `#0c0f0c` — light-section text |
| `--muted` | Soft gray-green on light; soft gray on dark |
| `--lime` | `#c8f542` — primary CTA, confirmed status, focus rings |
| `--partial` | Amber — partial status |
| `--unknown` | Rose — unknown status |
| Display font | Expressive (keep Fraunces or upgrade if needed for kinetic hero) |
| Body font | DM Sans Variable (or equivalent high-x-height sans) |

### Rules

- Brand **GroundFAQ** must remain the strongest hero text signal (stronger than nav logo).
- Lime is evidence language, not purple neon SaaS cliché.
- Effects must reinforce “source → status → citation”; cut any glow that does not.
- No decorative feature cards in hero; no stats strips / floating badges in first viewport.
- Dark fireworks live primarily in hero (and auth shell). Light sections stay typographic and scannable.

## 4. Page compositions

### 4.1 Home `/[locale]`

**Hero (dark, full-bleed):**

1. GroundFAQ (display)
2. One headline (promise)
3. One supporting sentence
4. CTA group: Start free (lime) + Try live demo (ghost)
5. Live chat stage (dominant product visual) with BorderBeam/shimmer
6. AI disclosure under chat

Background: Spotlight + BackgroundBeams or DotGrid. Staggered entrance for brand/headline/chat.

**Below fold (light paper), one job per section:**

1. Problem — generic AI invents  
2. How it works — 3 typographic steps (Add sources → Visitors ask → Cited answer or lead)  
3. Who it’s for — short list, not icon row  
4. Proof — confirmed + citation as visual language  
5. Pricing strip — Free / Starter / Growth + links  
6. Final CTA  

**Logged-in:** keep redirect from `/` to dashboard.

### 4.2 Pricing `/pricing` & Demo `/demo`

- Shared marketing shell: dark-capable nav, light page body  
- Pricing: shadcn-styled plans, lime primary on Free/start path  
- Demo: instructions + floating `widget.js` (embed story for customers); visual chrome matches marketing shell. Hero keeps the in-page chat stage.

### 4.3 Auth `/login` & `/register`

- Dark shell matching hero atmosphere (lighter fireworks than home — no competing chat stage)  
- shadcn Input / Label / Button  
- Lime primary submit  
- Quiet links to switch login ↔ register and back to marketing

## 5. Components

| Component | Responsibility |
| --- | --- |
| `MarketingShell` | Nav, footer, locale-aware links, session-aware CTA |
| `HeroStage` | Dark full-bleed stage, background effects, layout slots |
| `HeroChatPreview` | Live demo chat UI restyled for dark + lime statuses |
| Section blocks | Problem, How, Who, Proof, PricingStrip, FinalCta |
| Auth forms | Existing actions; new visual chrome only |
| shadcn primitives | `button`, `input`, `label`, (optional) `card` |

Copy-paste only **2–4** Aceternity/Magic effect components needed for hero/auth. Own the source under e.g. `components/ui/` and `components/marketing/effects/`.

## 6. Motion budget

1. Ambient Spotlight + beams/grid in hero  
2. BorderBeam / shimmer on chat stage  
3. Kinetic / staggered reveal: brand → headline → CTAs → chat  
4. Short scroll reveals on light sections  
5. Lime CTA hover/focus punch  

`prefers-reduced-motion: reduce` → disable ambient loops; keep simple opacity fades if any.

## 7. Technical integration

- Init shadcn for Next + Tailwind 4 in `apps/web`  
- Add deps: `motion`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, Radix primitives as required by shadcn  
- Replace current marketing CSS-heavy approach with tokenized theme + Tailwind utilities; keep CSS variables in `globals.css`  
- Preserve next-intl keys; refresh copy only where tone must match darker premium voice (no promise change)  
- Do not change chat API contract  
- Dashboard remains out of visual scope (may still use old slate styles)

## 8. Out of scope

- Dashboard redesign  
- Stripe checkout  
- Case study CMS / blog  
- Video production  
- Brand rename  
- Three.js / heavy 3D scenes in v1  

## 9. Success criteria

- First viewport feels like a product stage, not a soft teal brochure  
- Removing nav still leaves GroundFAQ as obvious brand  
- Live hero chat still returns real RAG answers with statuses/citations  
- Pricing, demo, login, register feel like one system  
- Page remains usable on mobile; fireworks do not block CTAs  
- EN + PL both render; lime contrast passes reasonable WCAG on dark/light for text CTAs  

## 10. Implementation note

After user approves this file, write an implementation plan (`writing-plans`) and execute on `feature/groundfaq-plan-a` (or a short follow-up branch). Prefer focused commits: design tokens/shadcn → hero stage → sections → auth → polish.
