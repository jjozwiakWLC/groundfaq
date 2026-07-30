# Premium SaaS Marketing Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Evidence Theater marketing surface with a light premium SaaS site (full nav/footer, real subpages, blog) backed by Payload CMS in-monorepo, while keeping live hero chat on the existing GroundFAQ API.

**Architecture:** Payload 3 runs inside `apps/web` at `/admin` on Postgres (schema `payload` to avoid colliding with app tables). Marketing routes under `app/[locale]/(marketing)` fetch pages/posts/globals via Payload Local API. next-intl keeps locale prefixes; middleware excludes `/admin` and Payload API routes. Front shell uses soft-blue design tokens + shadcn; `HeroChatPreview` stays a client island calling `/api/v1/chat`.

**Tech Stack:** Next.js 16, React 19, Payload 3, `@payloadcms/db-postgres`, `@payloadcms/richtext-lexical`, next-intl, Tailwind 4, shadcn/ui, motion, Vitest, existing Auth.js + chat API.

**Spec:** `docs/superpowers/specs/2026-07-30-premium-saas-marketing-design.md`

---

## File map

| Path | Responsibility |
| --- | --- |
| `apps/web/payload.config.ts` | Payload config (collections, globals, db, i18n) |
| `apps/web/src/payload/collections/*.ts` | Users (Payload), Media, Pages, Posts, ContactSubmissions |
| `apps/web/src/payload/globals/SiteSettings.ts` | Nav, footer, brand |
| `apps/web/src/payload/blocks/*.ts` | Section blocks |
| `apps/web/app/(payload)/admin/[[...segments]]/page.tsx` | Admin UI |
| `apps/web/app/(payload)/api/[...slug]/route.ts` | Payload REST |
| `apps/web/lib/cms/getPage.ts` | Fetch page by slug + locale |
| `apps/web/lib/cms/getPosts.ts` | Blog listing / by slug |
| `apps/web/lib/cms/getSiteSettings.ts` | Nav/footer |
| `apps/web/components/cms/RenderBlocks.tsx` | Map Payload blocks → React |
| `apps/web/components/site/SiteHeader.tsx` | Marketing nav + mobile drawer |
| `apps/web/components/site/SiteFooter.tsx` | Multi-column footer |
| `apps/web/components/site/*` | PageHero, FeatureGrid, Steps, PricingTable, CTABand, Prose |
| `apps/web/components/marketing/HeroChatPreview.tsx` | Light + soft-blue restyle |
| `apps/web/app/[locale]/(marketing)/**` | Routes for all marketing pages |
| `apps/web/scripts/seed-cms.ts` | EN+PL seed |
| `apps/web/app/globals.css` | Premium light tokens (replace lime/dark marketing defaults) |
| `apps/web/proxy.ts` | Exclude `/admin`, Payload APIs from next-intl |

---

### Task 1: Env + DB isolation for Payload

**Files:**
- Modify: `.env.example`
- Modify: `apps/web/.env.local` (local only, do not commit secrets)
- Modify: `docker-compose.yml` only if a second DB is easier — prefer **same Postgres, schema `payload`**

- [ ] **Step 1: Document env vars in `.env.example`**

Append (no secrets):

```env
# Payload CMS (same Postgres; tables live in schema "payload")
PAYLOAD_SECRET=
PAYLOAD_DATABASE_URL=postgresql://groundfaq:groundfaq@localhost:55432/groundfaq
```

Note in a one-line comment that `PAYLOAD_DATABASE_URL` may equal `DATABASE_URL`.

- [ ] **Step 2: Ensure local `.env` / `.env.local` have `PAYLOAD_SECRET` (openssl rand -base64 32) and `PAYLOAD_DATABASE_URL`**

Do not commit real secrets.

- [ ] **Step 3: Commit**

```bash
git add .env.example
git commit -m "chore: document Payload CMS env vars"
```

---

### Task 2: Install Payload packages + Next wiring scaffold

**Files:**
- Modify: `apps/web/package.json` (via pnpm)
- Modify: `apps/web/next.config.ts` (or `.mjs` — use whatever exists)
- Create: Payload app route files under `apps/web/app/(payload)/`
- Create: stub `apps/web/payload.config.ts`

- [ ] **Step 1: Install packages from `apps/web`**

```bash
cd "/Users/jakubjozwiak/Local Sites/chatbotex/apps/web" && pnpm add payload @payloadcms/next @payloadcms/db-postgres @payloadcms/richtext-lexical @payloadcms/translations sharp graphql
```

- [ ] **Step 2: Copy official blank-template Payload route files into `app/(payload)/`**

Minimum expected:
- `app/(payload)/layout.tsx`
- `app/(payload)/admin/[[...segments]]/page.tsx`
- `app/(payload)/api/[...slug]/route.ts`
- `app/(payload)/custom.scss` (if template requires)

Follow current Payload 3 blank template structure from docs/GitHub if filenames differ slightly — keep admin at `/admin`.

- [ ] **Step 3: Wrap Next config with `withPayload`**

```ts
import { withPayload } from "@payloadcms/next/withPayload";
// existing next config
export default withPayload(nextConfig);
```

- [ ] **Step 4: Minimal `payload.config.ts` that boots**

```ts
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: { user: "users", importMap: { baseDir: path.resolve(dirname) } },
  collections: [], // Task 3 fills these — temporarily add a minimal Users collection so admin boots
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  db: postgresAdapter({
    pool: { connectionString: process.env.PAYLOAD_DATABASE_URL || process.env.DATABASE_URL || "" },
    schemaName: "payload",
  }),
  sharp,
});
```

Add a minimal Payload `Users` collection auth-enabled (Payload’s own admin users — separate from Auth.js app users). Name the collection slug `users` only if it does not collide with Drizzle `users` table — **because schema is `payload`, slug `users` → `payload.users` is OK**.

- [ ] **Step 5: Update `proxy.ts` matcher to skip Payload**

```ts
export const config = {
  matcher: "/((?!api|admin|_next|_vercel|.*\\..*).*)",
};
```

Also skip `/(payload)/` if needed — primary need is `/admin` and Payload `/api/*` not rewritten by next-intl.

- [ ] **Step 6: Smoke `/admin`**

```bash
# with env loaded, next on 3332
curl -s -m 30 -o /dev/null -w "%{http_code}\n" http://localhost:3332/admin
```

Expected: `200` or `302` (not `500`).

- [ ] **Step 7: Commit**

```bash
git add apps/web/package.json pnpm-lock.yaml apps/web/payload.config.ts apps/web/app/\(payload\) apps/web/next.config.* apps/web/proxy.ts
git commit -m "feat(web): scaffold Payload CMS admin on Postgres schema"
```

---

### Task 3: Collections, blocks, SiteSettings global

**Files:**
- Create: `apps/web/src/payload/collections/Users.ts`
- Create: `apps/web/src/payload/collections/Media.ts`
- Create: `apps/web/src/payload/collections/Pages.ts`
- Create: `apps/web/src/payload/collections/Posts.ts`
- Create: `apps/web/src/payload/collections/ContactSubmissions.ts`
- Create: `apps/web/src/payload/globals/SiteSettings.ts`
- Create: `apps/web/src/payload/blocks/*.ts` (Hero, RichText, FeatureGrid, Steps, Pricing, CtaBand, TrustStrip)
- Modify: `apps/web/payload.config.ts` — register all + `localization: { locales: ['en','pl'], defaultLocale: 'en' }`

- [ ] **Step 1: Define shared CTA field group** used by Hero/CtaBand

```ts
export const ctaFields = [
  { name: "label", type: "text", required: true, localized: true },
  { name: "href", type: "text", required: true },
];
```

- [ ] **Step 2: `Pages` collection**

Fields: `title` (localized), `slug` (unique, text), `seo` group (metaTitle, metaDescription localized), `sections` blocks array. Enable localization on the collection.

Blocks must include boolean `showLiveChat` on Hero block (default false; home seed sets true).

- [ ] **Step 3: `Posts` collection**

`title`, `slug`, `excerpt`, `content` (richText), `cover` (upload→media), `publishedAt`, `_status` draft/published. Localized.

- [ ] **Step 4: `ContactSubmissions`**

`name`, `email`, `message`, `locale`, `createdAt` — admin read-only create from front later.

- [ ] **Step 5: `SiteSettings` global**

`brandName`, `nav` (array of { label localized, href, children[] }), `footerColumns` (array of { title localized, links[] }), default SEO.

- [ ] **Step 6: Wire into `buildConfig({ collections, globals, localization })`**

- [ ] **Step 7: Commit**

```bash
git add apps/web/src/payload apps/web/payload.config.ts
git commit -m "feat(cms): add Payload pages posts media siteSettings blocks"
```

---

### Task 4: CMS access helpers + unit test

**Files:**
- Create: `apps/web/lib/cms/getPayload.ts`
- Create: `apps/web/lib/cms/getPage.ts`
- Create: `apps/web/lib/cms/getPage.test.ts`
- Create: `apps/web/lib/cms/getPosts.ts`
- Create: `apps/web/lib/cms/getSiteSettings.ts`

- [ ] **Step 1: Write failing test for slug normalization**

```ts
// apps/web/lib/cms/getPage.test.ts
import { describe, expect, it } from "vitest";
import { normalizePageSlug } from "./getPage";

describe("normalizePageSlug", () => {
  it("maps empty and home aliases to home", () => {
    expect(normalizePageSlug("")).toBe("home");
    expect(normalizePageSlug("home")).toBe("home");
    expect(normalizePageSlug("/")).toBe("home");
  });

  it("strips leading slashes", () => {
    expect(normalizePageSlug("/features")).toBe("features");
  });
});
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
pnpm --filter @groundfaq/web test -- lib/cms/getPage.test.ts
```

- [ ] **Step 3: Implement helpers**

```ts
// getPayload.ts
import { getPayload } from "payload";
import config from "@payload-config"; // ensure ts path alias points to payload.config.ts

export async function getCms() {
  return getPayload({ config });
}

// getPage.ts
export function normalizePageSlug(slug: string): string {
  const s = slug.replace(/^\/+/, "").trim();
  if (!s || s === "home") return "home";
  return s;
}

export async function getPageBySlug(slug: string, locale: "en" | "pl") {
  const payload = await getCms();
  const normalized = normalizePageSlug(slug);
  const result = await payload.find({
    collection: "pages",
    locale,
    where: { slug: { equals: normalized } },
    limit: 1,
  });
  return result.docs[0] ?? null;
}
```

Implement `getPublishedPosts(locale)`, `getPostBySlug(slug, locale)`, `getSiteSettings(locale)` similarly.

Configure `@payload-config` alias in `tsconfig` / Next as required by Payload template.

- [ ] **Step 4: Run test — expect PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/web/lib/cms apps/web/tsconfig.json
git commit -m "feat(cms): add Payload Local API helpers and slug tests"
```

---

### Task 5: Seed script (full EN+PL content)

**Files:**
- Create: `apps/web/scripts/seed-cms.ts`
- Modify: root `package.json` script `"seed:cms": "tsx apps/web/scripts/seed-cms.ts"`

- [ ] **Step 1: Seed creates**

1. Admin user (email/password from env `PAYLOAD_SEED_EMAIL` / `PAYLOAD_SEED_PASSWORD` with safe defaults for local only)  
2. `siteSettings` nav + footer for en+pl  
3. Pages: `home`, `features`, `how-it-works`, `pricing`, `demo`, `about`, `contact`, `security` with real marketing copy (promise spine)  
4. At least 2 `posts` in en and pl  

Home hero block: `showLiveChat: true`.

Idempotent: upsert by slug (find then update/create).

- [ ] **Step 2: Run seed**

```bash
cd "/Users/jakubjozwiak/Local Sites/chatbotex" && set -a && source .env && set +a && pnpm seed:cms
```

Expected: logs “seeded pages: 8” (or similar) without stack traces.

- [ ] **Step 3: Commit**

```bash
git add apps/web/scripts/seed-cms.ts package.json
git commit -m "feat(cms): seed EN+PL marketing pages and blog posts"
```

---

### Task 6: Premium light design tokens + Button variants

**Files:**
- Modify: `apps/web/app/globals.css`
- Modify: `apps/web/components/ui/button.tsx` (primary = soft blue on light; keep usable darkGhost only if still needed or remove)

- [ ] **Step 1: Replace marketing tokens**

```css
:root {
  --bg: #fafafa;
  --surface: #ffffff;
  --ink: #0a0a0a;
  --muted: #667085;
  --border: #e5e7eb;
  --blue: #2563eb;
  --blue-ink: #ffffff;
  --partial: #d97706;
  --unknown: #e11d48;
  --background: var(--bg);
  --foreground: var(--ink);
  --font-sans: "DM Sans Variable", "DM Sans", "Segoe UI", sans-serif;
  --font-display: "Fraunces Variable", Fraunces, Georgia, serif;
}
```

Map `@theme` colors: `blue`, `ink`. Remove lime/dark Evidence Theater as defaults. Keep `.font-display`. Reduced-motion rules may drop `.et-*` if effects unused.

- [ ] **Step 2: Button default variant**

```ts
default: "bg-[var(--blue)] text-[var(--blue-ink)] hover:brightness-110",
secondary: "border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-black/5",
ghost: "text-[var(--ink)] hover:bg-black/5",
```

- [ ] **Step 3: Commit**

```bash
git add apps/web/app/globals.css apps/web/components/ui/button.tsx
git commit -m "style(web): switch marketing tokens to light premium soft blue"
```

---

### Task 7: SiteHeader + SiteFooter + MarketingShell

**Files:**
- Create: `apps/web/components/site/SiteHeader.tsx` (client for mobile drawer)
- Create: `apps/web/components/site/SiteFooter.tsx`
- Modify: `apps/web/app/[locale]/(marketing)/layout.tsx`
- Delete or stop using: `MarketingNav.tsx` Evidence Theater dark nav (replace imports)

- [ ] **Step 1: Header**

Sticky white/blur bar, logo GroundFAQ, desktop links from `getSiteSettings(locale)`, dropdowns for Product/Resources/Company, locale switcher (en|pl), CTA Button → `/register`. Mobile: hamburger drawer with same links. Use `auth()` only if layout passes session or fetch in server wrapper `SiteHeaderServer` that passes props to client header.

Pattern: server `SiteHeader` loads settings + session; client `SiteHeaderClient` for drawer.

- [ ] **Step 2: Footer**

Multi-column from `siteSettings.footerColumns` + © + locale links.

- [ ] **Step 3: Marketing layout**

```tsx
export default async function MarketingLayout({ children, params }: Props) {
  const { locale } = await params;
  const settings = await getSiteSettings(locale as "en" | "pl");
  return (
    <div className="min-h-full bg-[var(--bg)] text-[var(--ink)]">
      <SiteHeader locale={locale} settings={settings} />
      {children}
      <SiteFooter locale={locale} settings={settings} />
    </div>
  );
}
```

- [ ] **Step 4: Verify layout on `/en`**

```bash
curl -s -m 60 http://localhost:3332/en | rg -o "GroundFAQ|Features|Pricing|Blog|About" | sort -u
```

- [ ] **Step 5: Commit**

```bash
git add apps/web/components/site apps/web/app/[locale]/\(marketing\)/layout.tsx apps/web/components/marketing/MarketingNav.tsx
git commit -m "feat(web): premium SiteHeader and SiteFooter from CMS settings"
```

---

### Task 8: RenderBlocks + restyle HeroChatPreview + home page

**Files:**
- Create: `apps/web/components/cms/RenderBlocks.tsx`
- Create: `apps/web/components/site/{PageHero,FeatureGrid,Steps,PricingTable,CTABand,TrustStrip,ProofPanel}.tsx`
- Modify: `apps/web/components/marketing/HeroChatPreview.tsx` — light panel, `--blue` confirmed
- Modify: `apps/web/app/[locale]/(marketing)/page.tsx`
- Remove dependency on dark `HeroStage` / beams for home (delete usage; files may remain unused until cleaned in Task 12)

- [ ] **Step 1: Restyle chat**

Light surface, blue confirmed, ink text, shadcn Input/Button. API unchanged (`wk_demo_groundfaq`).

- [ ] **Step 2: `RenderBlocks`**

Switch on `block.blockType`; for `hero` with `showLiveChat`, render light hero layout + `<HeroChatPreview ... />` using block CTA labels (or i18n fallbacks for chat chrome strings still in messages).

- [ ] **Step 3: Home page**

```tsx
const page = await getPageBySlug("home", locale);
if (!page) notFound();
// auth redirect unchanged
return (
  <main>
    <RenderBlocks blocks={page.sections} locale={locale} />
  </main>
);
```

- [ ] **Step 4: Verify**

```bash
curl -s -m 90 -o /dev/null -w "%{http_code}\n" http://localhost:3332/en
curl -s -m 60 http://localhost:3332/api/v1/chat -H 'content-type: application/json' \
  -d '{"widgetKey":"wk_demo_groundfaq","message":"How long does shipping take?"}' \
  | python3 -c 'import sys,json; d=json.load(sys.stdin); assert d.get("status"); print(d["status"])'
```

- [ ] **Step 5: Commit**

```bash
git commit -m "feat(web): CMS-driven home with light live-chat hero"
```

---

### Task 9: CMS-driven marketing subpages

**Files:**
- Create/Replace routes:
  - `.../features/page.tsx`
  - `.../how-it-works/page.tsx`
  - `.../pricing/page.tsx`
  - `.../demo/page.tsx`
  - `.../about/page.tsx`
  - `.../contact/page.tsx`
  - `.../security/page.tsx`
- Create: `apps/web/components/site/ContactForm.tsx` + `apps/web/lib/actions/contact.ts`
- Keep demo `widget.js` embed logic from existing demo page

- [ ] **Step 1: Shared loader**

```tsx
async function CmsPage({ slug, locale }: { slug: string; locale: string }) {
  const page = await getPageBySlug(slug, locale as "en" | "pl");
  if (!page) notFound();
  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <RenderBlocks blocks={page.sections} locale={locale} />
    </main>
  );
}
```

Each route calls `CmsPage` with its slug. Set `generateMetadata` from `page.seo`.

- [ ] **Step 2: Contact form**

Server action creates `contact-submissions` via Payload Local API (or `payload.create`). Fields: name, email, message. Success/error UI in soft-blue system.

- [ ] **Step 3: Demo page**

CMS intro blocks + existing widget script resolution (`DEMO_WIDGET_KEY` / db lookup).

- [ ] **Step 4: Verify all return 200**

```bash
for p in features how-it-works pricing demo about contact security; do
  curl -s -m 45 -o /dev/null -w "/en/$p %{http_code}\n" "http://localhost:3332/en/$p"
done
```

- [ ] **Step 5: Commit**

```bash
git commit -m "feat(web): add CMS marketing subpages and contact form"
```

---

### Task 10: Blog index + post pages

**Files:**
- Create: `apps/web/app/[locale]/(marketing)/blog/page.tsx`
- Create: `apps/web/app/[locale]/(marketing)/blog/[slug]/page.tsx`
- Create: `apps/web/components/site/Prose.tsx`

- [ ] **Step 1: Index lists published posts** from `getPublishedPosts(locale)` with title, excerpt, link.

- [ ] **Step 2: `[slug]` renders cover + `Prose` from Lexical → HTML**

Use Payload’s rich text converter (`convertLexicalToHTML` or `@payloadcms/richtext-lexical/html` utility per installed version). If converter API differs, render with official helper from Payload 3 docs.

- [ ] **Step 3: Verify**

```bash
curl -s -m 45 -o /dev/null -w "blog:%{http_code}\n" http://localhost:3332/en/blog
```

- [ ] **Step 4: Commit**

```bash
git commit -m "feat(web): add CMS-powered blog index and posts"
```

---

### Task 11: Auth light restyle

**Files:**
- Modify: `apps/web/app/[locale]/(auth)/layout.tsx`
- Modify: login/register pages + forms

- [ ] **Step 1: Replace dark Evidence Theater auth shell with light card on `--bg`**

White surface card, ink text, blue Button primary, Link accents `text-[var(--blue)]`. Keep Auth.js actions unchanged. Input/Label may need light-mode className overrides (`bg-white border-[var(--border)] text-[var(--ink)]`).

- [ ] **Step 2: Verify `/en/login` `/en/register` 200**

- [ ] **Step 3: Commit**

```bash
git commit -m "style(web): light premium auth pages"
```

---

### Task 12: Remove Evidence Theater marketing defaults + polish

**Files:**
- Delete unused: `HeroStage.tsx`, `effects/*` if unused, old section components under `components/marketing/sections/*` if fully replaced
- Modify: spec status → Implemented
- Modify: `.env.example` if anything missing

- [ ] **Step 1: Grep for imports of deleted modules; fix breakages**

```bash
rg -n "HeroStage|BackgroundBeams|BorderBeam|MarketingNav|ProblemSection" apps/web --glob '*.tsx'
```

- [ ] **Step 2: Full smoke**

```bash
for p in /en /en/features /en/how-it-works /en/pricing /en/demo /en/about /en/contact /en/security /en/blog /en/login /en/register /pl /admin; do
  curl -s -m 60 -o /dev/null -w "$p %{http_code}\n" "http://localhost:3332$p"
done
```

Expected: pages `200`; `/admin` `200`/`302`.

- [ ] **Step 3: Mark spec implemented + commit**

```bash
git commit -m "chore: retire Evidence Theater marketing defaults; mark premium SaaS spec implemented"
```

---

## Spec coverage

| Spec item | Task(s) |
| --- | --- |
| Light premium + soft blue | 6, 7, 8, 11 |
| Payload in monorepo `/admin` | 2, 3 |
| Postgres schema isolation | 1, 2 |
| Full sitemap pages | 5, 8, 9, 10 |
| Live chat hero | 8 |
| EN+PL seed editable in admin | 3, 5 |
| Nav + footer | 3, 5, 7 |
| Blog | 10 |
| Auth restyle | 11 |
| Contact submissions | 3, 9 |
| Retire Evidence Theater defaults | 6, 12 |
| Dashboard untouched | (no tasks touch app dashboard) |

## Self-review notes

- Contact uses Payload `contact-submissions` (decided — not mailto-only).
- Lexical HTML converter API must be verified against installed Payload version in Task 10.
- Payload `Users` are CMS admins only; Auth.js app users remain separate.
- next-intl middleware exclusion for `/admin` is mandatory (Task 2).

---

## Execution handoff

Plan complete and saved to `docs/superpowers/plans/2026-07-30-premium-saas-marketing.md`.

**1. Subagent-Driven (recommended)** — fresh subagent per task + reviews  
**2. Inline Execution** — this session with checkpoints  

Which approach?
