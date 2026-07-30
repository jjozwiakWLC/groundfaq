# GroundFAQ Premium SaaS Marketing Site — Design Spec

**Date:** 2026-07-30  
**Status:** Approved in brainstorm — awaiting user review of this file  
**Supersedes (visual + IA):** Evidence Theater dark/lime marketing (`2026-07-29-evidence-theater-redesign.md`). Product promise and live-demo chat API remain.  
**Scope:** Full marketing site (home + subpages + footer/nav) with Payload CMS for editable EN/PL content; auth pages restyled to match; live chat in hero.

## 1. Decisions locked in

| Topic | Decision |
| --- | --- |
| Aesthetic | **Premium light SaaS** (Stripe/Linear-adjacent): airy, strong type, ink text, soft blue accent — not dark/lime Evidence Theater |
| Approach | Payload CMS **inside the Next monorepo** (`/admin`), marketing pages as RSC reading collections/globals |
| Accent | Ink + soft blue (CTA, links, focus, confirmed status) |
| Hero proof | **Live chat demo** (real `/api/v1/chat`, `wk_demo_groundfaq`) with premium light panel |
| Content | Full EN + PL copy seeded once; editable afterward in Payload |
| Sitemap | Home, Features, How it works, Pricing, Demo, About, Contact, Security, Blog (+ slug), Login/Register, Admin |
| Motion | Purposeful, restrained (entrance, hover, scroll reveal) — no beam/glow disco default |
| Graphics | UI/product mocks (SVG/CSS), not stock photography; blog covers via Payload Media |
| Out of scope | Dashboard redesign, Stripe, advanced CMS roles, custom designer illustrations |

## 2. Product promise (unchanged spine)

> Answers only from your sources — with proof.

Supporting line: Connect your site and docs. GroundFAQ answers with citations, refuses to invent when unsure, and turns unknowns into leads.

Audience: service businesses with repetitive FAQ / lead questions.

Not: “Build a chatbot in two minutes.”

## 3. Visual system

### Tokens (target)

| Token | Role |
| --- | --- |
| `--bg` | Near-white / soft gray paper (`#fafafa`–`#ffffff`) |
| `--surface` | White elevated panels |
| `--ink` | Near-black text |
| `--muted` | Secondary text |
| `--border` | Hairline borders |
| `--blue` | Soft blue accent (CTA, links, focus, confirmed) |
| `--partial` / `--unknown` | Amber / rose for answer statuses |
| Display + body fonts | Expressive display + readable sans (keep or upgrade from current fontsource pair for light SaaS polish) |

### Rules

- Brand **GroundFAQ** remains a hero-level signal (not only nav).
- One composition in first viewport: brand, headline, support, CTAs, live chat — no stats strips, floating badges, or feature grids in hero.
- Soft blue is trust/product accent — avoid purple AI cliché and dark neon.
- Nav is professional and complete; footer is multi-column and always present on marketing pages.
- Auth pages match light premium system (not a separate dark shell).

## 4. Information architecture

| Route | Purpose | CMS source |
| --- | --- | --- |
| `/[locale]` | Sales home | `pages` slug `home` + live chat embed (code) |
| `/[locale]/features` | Feature depth | `pages` slug `features` |
| `/[locale]/how-it-works` | Process | `pages` slug `how-it-works` |
| `/[locale]/pricing` | Plans | `pages` slug `pricing` (may sync with existing plan structure) |
| `/[locale]/demo` | Widget demo | Page chrome from CMS; widget script stays code |
| `/[locale]/about` | Company | `pages` slug `about` |
| `/[locale]/contact` | Contact | `pages` slug `contact` (+ form handler — mailto or simple API) |
| `/[locale]/security` | Trust / security | `pages` slug `security` |
| `/[locale]/blog` | Resources index | `posts` collection |
| `/[locale]/blog/[slug]` | Article | `posts` by slug |
| `/[locale]/login`, `/register` | Auth | Existing Auth.js; restyled chrome only |
| `/admin` | Payload admin | Payload 3 |

**Nav (example structure, editable via `siteSettings`):** Product → Features, How it works; Pricing; Demo; Resources → Blog, Security; Company → About, Contact; CTA Get started.

**Footer:** Product / Resources / Company / Legal columns + locale switcher + ©.

## 5. Home composition

1. **Hero** — brand, promise, support, Start free + Try demo, live chat stage, AI disclosure  
2. **Trust strip** — optional placeholder logos or short trust line (CMS)  
3. **Features preview** — 3–6 features → `/features`  
4. **How it works** — 3 steps → `/how-it-works`  
5. **Proof** — confirmed + citation visual language  
6. **Pricing teaser** → `/pricing`  
7. **Final CTA band**  

Live chat remains a React island calling the existing public chat API (not CMS-authored answers).

## 6. Payload data model

### Collections

**`pages`**
- `slug` (unique)
- `title`
- `seo` (title, description)
- Localized fields for `en` / `pl`
- `sections`: array of blocks, e.g.:
  - `hero` (headline, subcopy, primaryCta, secondaryCta) — chat mount is a code flag `showLiveChat`
  - `richText`
  - `featureGrid` (items: title, body, icon key)
  - `steps` (ordered items)
  - `pricing` (plan refs or inline plan cards)
  - `ctaBand`
  - `trustStrip`

**`posts`**
- `title`, `slug`, `excerpt`, `body` (rich text), `cover` (media), `publishedAt`, `status`
- Localized `en` / `pl`

**`media`**
- Uploads for covers / diagrams

### Globals

**`siteSettings`**
- Brand name
- Nav items (label, href, children)
- Footer columns
- Default SEO
- Localized where needed

### Seed

Ship a seed script that creates all pages + starter blog posts + nav/footer in **EN and PL** so the site is complete on first run. Operator then edits in `/admin`.

### Database

Use existing Postgres. Prefer a dedicated Payload schema or database name/prefix so CMS tables do not collide with GroundFAQ app tables (`users`, `agents`, etc.). Document connection env vars in `.env.example` (no secrets).

## 7. Components (front)

| Component | Role |
| --- | --- |
| `SiteHeader` | Full nav, mobile drawer, locale, CTA |
| `SiteFooter` | Multi-column footer |
| `PageHero` | Inner-page title band |
| `FeatureGrid` | Feature cards |
| `Steps` | How-it-works |
| `PricingTable` | Plans |
| `CTABand` | Final / mid-page CTA |
| `Prose` | Blog / long-form |
| `HeroChatPreview` | Restyle to light + soft blue (API unchanged) |
| `MarketingShell` | Header + footer wrapper |

Replace Evidence Theater dark effects as the default marketing language (Spotlight/Beams/BorderBeam optional or removed from marketing home).

## 8. Motion

1. Hero copy + chat subtle fade/rise  
2. Section scroll reveals (short, once)  
3. CTA / link hover transitions  
4. Mobile nav open/close  

Respect `prefers-reduced-motion` (disable ambient loops; keep simple opacity if any).

## 9. Technical integration

- Integrate **Payload 3** with Next App Router in `apps/web` (admin at `/admin`)
- Marketing routes fetch by locale + slug from Payload (Local API preferred on server)
- Keep **next-intl** for routing; align Payload locales with `en` / `pl`
- Restyle auth to light premium; do not change Auth.js actions
- Preserve logged-in redirect from `/` → dashboard
- Demo page: CMS chrome + existing `widget.js` embed
- Contact: v1 mailto or lightweight server action storing to DB/email — decide in implementation plan (prefer server action + store or email env)

## 10. Out of scope

- App dashboard visual redesign  
- Stripe billing UI  
- Advanced Payload access control / editorial workflows  
- Custom illustration commission  
- Full SEO program (basic meta from CMS is in scope; sitemap/RSS nice-to-have if cheap)

## 11. Success criteria

- Visitor perceives a complete SaaS marketing site (nav, footer, real subpages), not a single landing experiment  
- Home hero still proves the product via **live** grounded chat  
- Copy for all listed pages exists in EN and PL and is editable in `/admin` without code deploys for text changes  
- Visual language is light premium + soft blue; Evidence Theater dark/lime is retired from marketing defaults  
- Mobile: usable nav drawer, readable hero + chat, no broken footer  

## 12. Implementation note

After user approves this file, write an implementation plan (`writing-plans`) and execute on `feature/groundfaq-plan-a` (or a dedicated branch). Suggested commit series: Payload scaffold + schema → seed → design tokens/shell → home → subpages → blog → auth restyle → polish.

**Risk / size:** This is a large sub-project. The plan should keep vertical slices shippable (e.g. Payload + home shell first, then remaining pages), without dropping the approved sitemap.
