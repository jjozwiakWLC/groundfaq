# Sales Landing Redesign (A+B+C) — Design Spec

**Date:** 2026-07-30  
**Status:** Implemented for Ads launch (2026-07-30 evening)  
**Constraint:** Landing must be Ads-ready tonight (PL primary for paid traffic unless ads are EN).

**Metering note:** Free cap enforced as **50 messages / tenant / calendar month** (`FREE_MONTHLY_MESSAGE_LIMIT`). Landing copy matches that (not per-visitor) until visitor-level metering ships.

## 1. Decisions locked in

| Topic | Decision |
| --- | --- |
| Direction | **A + B + C polish**: evidence statuses + growth “unknown→lead” + atmospheric light SaaS |
| Primary persona | Marketing / growth (mix audience, lead narrative on marketers) |
| Funnel | Live demo → **Start free** → embed → hit limit → upgrade |
| Free tier | **50 messages / tenant account / month** (honest metering; not per-visitor yet) |
| Hero proof | Keep **live chat** (`wk_demo_groundfaq`) |
| Ads launch | Same day — message match, mobile, clear single primary conversion |

## 2. Competitive wedge (for copy)

Competitors (Denser, ChattyBox, CustomGPT) sell crawl + citations. GroundFAQ sells:

1. **Strict grounded answers with visible status** (confirmed / partial / unknown)  
2. **Unknown → lead capture** (recovery, not dead end)  
3. **Try before buy** via live demo on the page  

Landing must make (2) obvious in the first scroll — Ads visitors won’t hunt for USP.

## 3. Google Ads readiness

| Requirement | Landing rule |
| --- | --- |
| Message match | H1 / first line must echo likely ads: trust / no inventing / leads from unanswered Qs |
| One primary CTA | **Start free — 50 wiadomości** → `/register` (or `/pl/register`) |
| Secondary CTA | Try live demo (focus/scroll to hero chat) |
| Above the fold | Brand + H1 + support + both CTAs + chat visible on desktop; on mobile: H1 + CTAs then chat |
| Speed | No heavy hero video; keep chat island; avoid layout shift |
| Mobile | Thumb-friendly CTAs; chat usable; no horizontal overflow |
| Trust for paid | Short disclosure under chat; freemium limit stated honestly near CTAs |
| Tracking hooks | Keep stable `id`/`data-cta` on primary buttons for GTM/Ads (`data-cta="start-free"`, `data-cta="try-demo"`) — wire GTM later if missing |
| Locale | Ship **PL home** as Ads destination first; EN copy updated in parallel in CMS seed |

## 4. Home section order

1. **Hero** — atmospheric bg, brand, growth H1, support, CTAs + live chat + AI disclosure  
2. **Status proof** — three cards: Confirmed / Partial / Unknown→lead (wire `ProofPanel` or CMS-equivalent)  
3. **Marketing benefits** — 3 bullets (tickets ↓, leads from gaps, citations = trust)  
4. **How it works** — 3 steps + embed one-liner  
5. **Freemium callout** — Free = 50 msg/account/mo; then paid  
6. **Pricing teaser** — Free / Starter / Growth aligned with 50 msg  
7. **Final CTA band** — Start free + Try demo  

Remove or replace the current “trust strip” of empty capability labels — it hurts Ads trust.

## 5. Copy spine (PL — Ads primary)

**H1 (candidate):**  
Zamień pytania bez odpowiedzi w leady — bez zmyślonych odpowiedzi AI.

**Support:**  
GroundFAQ odpowiada tylko z Twoich źródeł, pokazuje dowód i status. Gdy nie wie — zbiera kontakt zamiast zgadywać.

**Primary CTA:** Start free — 50 wiadomości  
**Secondary:** Wypróbuj live  

**Status section headline:** Trzy stany odpowiedzi. Zero ściemy.

**Freemium:**  
Na free masz 50 wiadomości / miesiąc na koncie. Wrzuć widget, przetestuj na żywo, upgraduj gdy rośnie ruch.

EN equivalents in seed for `/en`.

## 6. Visual

- Soft atmospheric background on hero (gradient / subtle mesh) — not flat `#fafafa` only  
- Keep Fraunces + DM Sans, ink + soft blue  
- Proof cards with status colors already in tokens  
- Motion: existing reveal + 1–2 hero fades — restrained  
- Follow existing frontend design rules (brand-first, one composition in first viewport, no junk badges)

## 7. Product / eng deltas for Ads honesty

| Change | Why |
| --- | --- |
| Set free message limit to **50** (per visitor/user month as product defines today) | Match landing claim |
| Pricing CMS / seed copy reflects 50 msg free | No contradiction for Ads |
| Optional: surface limit in register success / dashboard | Post-click consistency |

If current metering is tenant-monthly not per-visitor, **document in implementation**: either (a) change metering to per-visitor 50, or (b) temporarily market “50 wiadomości / miesiąc na free” as tenant cap if visitor-level isn’t ready — **prefer (a)** to match this spec; if (a) is too large for tonight, land copy as tenant free cap of 50 and note follow-up for per-visitor.

**Tonight decision:** Implement **tenant free monthly message limit = 50** if per-visitor isolation isn’t already productized; update landing copy to the accurate metering sentence. Do not lie in Ads.

## 8. Out of scope (tonight)

- Full Google Tag Manager / Ads conversion tag install (unless `.env` already has IDs — then add script)  
- Stripe checkout  
- New case-study pages  
- Dashboard redesign  

## 9. Done when

- [ ] `/pl` home matches section order + atmosphere + proof + freemium  
- [ ] CTAs have `data-cta` hooks  
- [ ] Free limit number in product + pricing/home copy agree  
- [ ] Mobile hero usable; smoke `/pl` and `/en` 200  
- [ ] Live demo still answers from demo KB  

## 10. Non-goals

Pixel-perfect Figma; dark mode; purple AI aesthetic.
