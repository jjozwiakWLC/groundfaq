# Evidence Theater Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign GroundFAQ marketing (home, pricing, demo) and auth (login, register) into the approved Evidence Theater look: dark product-stage hero with live chat + fireworks, light narrative below, electric lime accent.

**Architecture:** Tokenized CSS variables + Tailwind 4 utilities; shadcn primitives for forms/buttons; owned copy-paste motion effects under `components/marketing/effects/`; marketing composition via `HeroStage` + section components; auth gets a dark shell sharing the same tokens. Chat API unchanged (`wk_demo_groundfaq`).

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind 4, next-intl, shadcn/ui (Radix), `motion`, `@fontsource-variable/dm-sans` + `fraunces`, Vitest for small unit tests.

**Spec:** `docs/superpowers/specs/2026-07-29-evidence-theater-redesign.md`

---

## File map

| Path | Responsibility |
| --- | --- |
| `apps/web/components.json` | shadcn config |
| `apps/web/lib/utils.ts` | `cn()` helper |
| `apps/web/lib/utils.test.ts` | Unit tests for `cn` |
| `apps/web/components/ui/button.tsx` | shadcn Button (lime primary) |
| `apps/web/components/ui/input.tsx` | shadcn Input |
| `apps/web/components/ui/label.tsx` | shadcn Label |
| `apps/web/components/marketing/effects/spotlight.tsx` | Hero/auth ambient spotlight |
| `apps/web/components/marketing/effects/background-beams.tsx` | Hero beams |
| `apps/web/components/marketing/effects/border-beam.tsx` | Animated border on chat stage |
| `apps/web/components/marketing/HeroStage.tsx` | Dark full-bleed hero chrome |
| `apps/web/components/marketing/HeroChatPreview.tsx` | Live demo chat (restyle) |
| `apps/web/components/marketing/MarketingNav.tsx` | Shared nav |
| `apps/web/components/marketing/sections/*.tsx` | Problem, How, Who, Proof, PricingStrip, FinalCta |
| `apps/web/app/globals.css` | Tokens + reduced-motion + marketing/auth base |
| `apps/web/app/[locale]/(marketing)/*` | Pages/layout wiring |
| `apps/web/app/[locale]/(auth)/*` | Dark auth shell + form chrome |
| `apps/web/messages/en.json` / `pl.json` | Copy tweaks if tone needs dark premium voice |

---

### Task 1: Design tokens in `globals.css`

**Files:**
- Modify: `apps/web/app/globals.css`

- [ ] **Step 1: Replace `:root` tokens and body defaults**

Replace the current soft-teal brochure tokens with Evidence Theater tokens. Keep `@import "tailwindcss"` and fontsource is loaded from layout (leave imports as-is).

```css
@import "tailwindcss";

:root {
  --bg-dark: #07080a;
  --surface-dark: #111318;
  --bg-light: #f6f7f4;
  --ink: #0c0f0c;
  --muted-on-light: #5c6b64;
  --muted-on-dark: #9aa3ad;
  --lime: #c8f542;
  --lime-ink: #0c0f0c;
  --partial: #f59e0b;
  --unknown: #fb7185;
  --border-dark: rgba(200, 245, 66, 0.18);
  --border-light: #d5e0da;
  --font-sans: "DM Sans Variable", "DM Sans", "Segoe UI", sans-serif;
  --font-display: "Fraunces Variable", Fraunces, Georgia, serif;

  --background: var(--bg-light);
  --foreground: var(--ink);
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-lime: var(--lime);
  --color-ink: var(--ink);
  --font-sans: var(--font-sans);
  --font-display: var(--font-display);
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-sans);
}

@media (prefers-reduced-motion: reduce) {
  .et-ambient,
  .et-border-beam {
    animation: none !important;
  }
}
```

Remove obsolete soft-teal marketing class blocks that fight the new system (`.marketing-shell` gradients, old `.btn-primary` teal, old `.hero-chat*` if rewritten in components). Keep the file lean: tokens + a few layout utilities only; prefer Tailwind classes in TSX.

Minimal utilities to keep:

```css
.font-display {
  font-family: var(--font-display);
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/web/app/globals.css
git commit -m "style: add Evidence Theater design tokens"
```

---

### Task 2: `cn()` utility + test + deps

**Files:**
- Create: `apps/web/lib/utils.ts`
- Create: `apps/web/lib/utils.test.ts`
- Modify: `apps/web/package.json` (via pnpm)

- [ ] **Step 1: Write failing test**

```ts
// apps/web/lib/utils.test.ts
import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("merges class names and resolves conflicts", () => {
    expect(cn("px-2 py-1", "px-4")).toContain("px-4");
    expect(cn("px-2 py-1", "px-4")).not.toContain("px-2");
  });
});
```

- [ ] **Step 2: Run test — expect FAIL (module missing)**

```bash
cd "/Users/jakubjozwiak/Local Sites/chatbotex" && pnpm --filter @groundfaq/web test -- lib/utils.test.ts
```

Expected: FAIL resolving `./utils` or `cn`.

- [ ] **Step 3: Install deps and implement `cn`**

```bash
cd "/Users/jakubjozwiak/Local Sites/chatbotex/apps/web" && pnpm add clsx tailwind-merge class-variance-authority lucide-react motion @radix-ui/react-slot @radix-ui/react-label
```

```ts
// apps/web/lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 4: Run test — expect PASS**

```bash
pnpm --filter @groundfaq/web test -- lib/utils.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add apps/web/lib/utils.ts apps/web/lib/utils.test.ts apps/web/package.json pnpm-lock.yaml
git commit -m "feat(web): add cn helper and UI foundation deps"
```

---

### Task 3: shadcn Button / Input / Label (manual, Tailwind 4)

**Files:**
- Create: `apps/web/components.json`
- Create: `apps/web/components/ui/button.tsx`
- Create: `apps/web/components/ui/input.tsx`
- Create: `apps/web/components/ui/label.tsx`

Prefer manual files (CLI can fight monorepo + Tailwind 4). Match shadcn patterns.

- [ ] **Step 1: Add `components.json`**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

- [ ] **Step 2: Create Button with lime primary**

```tsx
// apps/web/components/ui/button.tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[var(--lime)] text-[var(--lime-ink)] hover:brightness-110",
        secondary:
          "border border-white/20 bg-transparent text-white hover:bg-white/10",
        ghost: "border border-[var(--border-light)] bg-transparent text-[var(--ink)] hover:bg-black/5",
        darkGhost: "border border-white/15 text-white/90 hover:bg-white/10",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
```

- [ ] **Step 3: Create Input + Label**

```tsx
// apps/web/components/ui/input.tsx
import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "flex h-11 w-full rounded-xl border border-white/15 bg-black/40 px-3 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)]",
        className
      )}
      {...props}
    />
  );
}
```

```tsx
// apps/web/components/ui/label.tsx
"use client";
import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "@/lib/utils";

export function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      className={cn("text-sm font-medium text-white/80", className)}
      {...props}
    />
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/web/components.json apps/web/components/ui
git commit -m "feat(web): add shadcn button input label for Evidence Theater"
```

---

### Task 4: Motion effects (Spotlight, Beams, BorderBeam)

**Files:**
- Create: `apps/web/components/marketing/effects/spotlight.tsx`
- Create: `apps/web/components/marketing/effects/background-beams.tsx`
- Create: `apps/web/components/marketing/effects/border-beam.tsx`

Owned implementations inspired by Aceternity/Magic — no Three.js.

- [ ] **Step 1: Spotlight**

```tsx
// apps/web/components/marketing/effects/spotlight.tsx
"use client";

import { cn } from "@/lib/utils";

export function Spotlight({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "et-ambient pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,245,66,0.22),transparent_65%)] blur-2xl",
        className
      )}
    />
  );
}
```

- [ ] **Step 2: Background beams (CSS-driven)**

```tsx
// apps/web/components/marketing/effects/background-beams.tsx
"use client";

import { cn } from "@/lib/utils";

export function BackgroundBeams({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "et-ambient pointer-events-none absolute inset-0 overflow-hidden opacity-70",
        className
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-size-[48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="absolute left-1/4 top-0 h-full w-px bg-linear-to-b from-transparent via-[var(--lime)]/40 to-transparent" />
      <div className="absolute left-2/3 top-0 h-full w-px bg-linear-to-b from-transparent via-white/20 to-transparent" />
    </div>
  );
}
```

- [ ] **Step 3: BorderBeam wrapper**

```tsx
// apps/web/components/marketing/effects/border-beam.tsx
"use client";

import { cn } from "@/lib/utils";

export function BorderBeam({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative rounded-2xl p-px", className)}>
      <div
        aria-hidden
        className="et-border-beam pointer-events-none absolute inset-0 rounded-2xl"
        style={{
          background:
            "conic-gradient(from var(--beam-angle, 0deg), transparent 40%, var(--lime) 50%, transparent 60%)",
          animation: "et-spin 4s linear infinite",
        }}
      />
      <div className="relative rounded-2xl bg-[var(--surface-dark)]">{children}</div>
      <style jsx>{`
        @keyframes et-spin {
          to {
            --beam-angle: 360deg;
          }
        }
        @property --beam-angle {
          syntax: "<angle>";
          inherits: false;
          initial-value: 0deg;
        }
      `}</style>
    </div>
  );
}
```

If `styled-jsx` is awkward in the monorepo, put `@keyframes et-spin` and `@property --beam-angle` in `globals.css` instead and drop the `<style jsx>` block.

- [ ] **Step 4: Commit**

```bash
git add apps/web/components/marketing/effects apps/web/app/globals.css
git commit -m "feat(web): add Evidence Theater hero motion effects"
```

---

### Task 5: Restyle `HeroChatPreview` for dark + lime

**Files:**
- Modify: `apps/web/components/marketing/HeroChatPreview.tsx`

- [ ] **Step 1: Keep API contract; restyle markup/classes**

Preserve:
- `DEMO_KEY = "wk_demo_groundfaq"`
- `POST /api/v1/chat` body `{ widgetKey, message }`
- Props: `placeholder`, `sendLabel`, `statusConfirmed|Partial|Unknown`, `tryAgain`
- Starter messages OK, but update starter citation URL tone if desired

Visual targets:
- Dark panel (`bg-[var(--surface-dark)]`, white text)
- Status confirmed → `text-[var(--lime)]`
- User bubble → lime bg / dark text
- Assistant bubble → `#1a1d24`
- Form input uses shadcn `Input`; send uses `Button`

Do not change fetch logic except error handling already present.

- [ ] **Step 2: Manual smoke (dev server on :3332)**

```bash
curl -s -m 60 http://localhost:3332/api/v1/chat \
  -H 'content-type: application/json' \
  -d '{"widgetKey":"wk_demo_groundfaq","message":"How long does shipping take?"}' \
  | python3 -c 'import sys,json; d=json.load(sys.stdin); assert d.get("status"); print(d["status"])'
```

Expected: prints a status (`confirmed` / `partial` / `unknown`).

- [ ] **Step 3: Commit**

```bash
git add apps/web/components/marketing/HeroChatPreview.tsx
git commit -m "style(web): dark lime HeroChatPreview for Evidence Theater"
```

---

### Task 6: `HeroStage` + `MarketingNav`

**Files:**
- Create: `apps/web/components/marketing/HeroStage.tsx`
- Create: `apps/web/components/marketing/MarketingNav.tsx`
- Modify: `apps/web/app/[locale]/(marketing)/layout.tsx`

- [ ] **Step 1: HeroStage**

```tsx
// apps/web/components/marketing/HeroStage.tsx
"use client";

import { motion, useReducedMotion } from "motion/react";
import { Spotlight } from "./effects/spotlight";
import { BackgroundBeams } from "./effects/background-beams";
import { BorderBeam } from "./effects/border-beam";

export function HeroStage({
  brand,
  title,
  subtitle,
  actions,
  chat,
  disclosure,
}: {
  brand: React.ReactNode;
  title: React.ReactNode;
  subtitle: React.ReactNode;
  actions: React.ReactNode;
  chat: React.ReactNode;
  disclosure: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const fade = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.55 } };

  return (
    <section className="relative isolate overflow-hidden bg-[var(--bg-dark)] text-white">
      <Spotlight />
      <BackgroundBeams />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2 lg:items-center lg:min-h-[calc(100vh-4.5rem)]">
        <div>
          <motion.div {...fade(0)} className="font-display text-5xl font-semibold tracking-tight md:text-6xl">
            {brand}
          </motion.div>
          <motion.h1 {...fade(0.12)} className="font-display mt-4 max-w-[22ch] text-2xl font-medium tracking-tight md:text-3xl">
            {title}
          </motion.h1>
          <motion.p {...fade(0.2)} className="mt-4 max-w-md text-base text-[var(--muted-on-dark)]">
            {subtitle}
          </motion.p>
          <motion.div {...fade(0.28)} className="mt-8 flex flex-wrap gap-3">
            {actions}
          </motion.div>
        </div>
        <motion.div {...fade(0.36)}>
          <BorderBeam>{chat}</BorderBeam>
          <div className="mt-3 text-sm text-[var(--muted-on-dark)]">{disclosure}</div>
        </motion.div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: MarketingNav (server component OK)**

Use `auth()` + `Link` from `@/i18n/routing` + `Button` with `asChild` for CTAs. Dark translucent bar over hero; when scrolled over light sections it can stay dark (simpler) or use a solid dark bar always for consistency.

- [ ] **Step 3: Wire marketing layout**

```tsx
// layout: MarketingNav + children + footer on light/dark aware bg
export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-full bg-[var(--bg-light)]">
      <MarketingNav />
      {children}
      <footer className="border-t border-[var(--border-light)] px-5 py-8 text-sm text-[var(--muted-on-light)]">
        © {new Date().getFullYear()} GroundFAQ
      </footer>
    </div>
  );
}
```

Note: home hero is full-bleed dark under/through nav — nav should be `absolute`/`sticky` with transparent dark backdrop.

- [ ] **Step 4: Commit**

```bash
git add apps/web/components/marketing/HeroStage.tsx apps/web/components/marketing/MarketingNav.tsx apps/web/app/[locale]/\(marketing\)/layout.tsx
git commit -m "feat(web): Evidence Theater HeroStage and marketing nav"
```

---

### Task 7: Home page sections + compose home

**Files:**
- Create: `apps/web/components/marketing/sections/ProblemSection.tsx`
- Create: `apps/web/components/marketing/sections/HowSection.tsx`
- Create: `apps/web/components/marketing/sections/WhoSection.tsx`
- Create: `apps/web/components/marketing/sections/ProofSection.tsx`
- Create: `apps/web/components/marketing/sections/PricingStrip.tsx`
- Create: `apps/web/components/marketing/sections/FinalCta.tsx`
- Modify: `apps/web/app/[locale]/(marketing)/page.tsx`

- [ ] **Step 1: Section components**

Each section: one `h2`, one lede, content. Light paper background, `font-display` headings, lime accents sparingly. Optional `motion` whileInView with `once: true` and respect reduced motion.

Reuse existing `Marketing.home.*` i18n keys from `en.json` / `pl.json` (already expanded).

- [ ] **Step 2: Rewrite home page**

Keep logged-in redirect:

```tsx
const session = await auth();
if (session?.user) {
  return redirect({ href: "/dashboard", locale });
}
```

Compose:

```tsx
<main>
  <HeroStage
    brand={t("brand")}
    title={t("title")}
    subtitle={t("subtitle")}
    actions={<>
      <Button asChild><Link href="/register">{t("ctaRegister")}</Link></Button>
      <Button asChild variant="secondary"><Link href="/demo">{t("ctaDemo")}</Link></Button>
    </>}
    chat={<HeroChatPreview ... />}
    disclosure={t("aiDisclosure")}
  />
  <div className="mx-auto max-w-6xl px-5">
    <ProblemSection ... />
    <HowSection ... />
    <WhoSection ... />
    <ProofSection ... />
    <PricingStrip ... />
    <FinalCta ... />
  </div>
</main>
```

- [ ] **Step 3: Verify pages**

```bash
curl -s -m 60 -o /dev/null -w "%{http_code}\n" http://localhost:3332/en
curl -s -m 30 http://localhost:3332/en | rg -o "GroundFAQ|Answers only from your sources|hero-chat|c8f542|Start free" | sort -u
```

Expected: `200` and key strings present.

- [ ] **Step 4: Commit**

```bash
git add apps/web/components/marketing/sections apps/web/app/[locale]/\(marketing\)/page.tsx
git commit -m "feat(web): compose Evidence Theater sales home"
```

---

### Task 8: Pricing + Demo restyle

**Files:**
- Modify: `apps/web/app/[locale]/(marketing)/pricing/page.tsx`
- Modify: `apps/web/app/[locale]/(marketing)/demo/page.tsx`

- [ ] **Step 1: Pricing**

Light body, `font-display` title, three plans using `Button` (Free → `/register` or mailto per existing keys — keep existing mailto CTAs from `Marketing.pricing` unless home strip already uses register; do not break waitlist mailto links on `/pricing`).

- [ ] **Step 2: Demo**

Keep `widget.js` script + `resolveDemoWidgetKey`. Restyle page chrome to light paper + muted instructions; list sample questions with lime bullets.

- [ ] **Step 3: Verify**

```bash
curl -s -m 30 -o /dev/null -w "pricing:%{http_code}\n" http://localhost:3332/en/pricing
curl -s -m 30 -o /dev/null -w "demo:%{http_code}\n" http://localhost:3332/en/demo
```

- [ ] **Step 4: Commit**

```bash
git add apps/web/app/[locale]/\(marketing\)/pricing/page.tsx apps/web/app/[locale]/\(marketing\)/demo/page.tsx
git commit -m "style(web): Evidence Theater pricing and demo pages"
```

---

### Task 9: Auth dark shell + forms

**Files:**
- Modify: `apps/web/app/[locale]/(auth)/layout.tsx`
- Modify: `apps/web/app/[locale]/(auth)/login/page.tsx`
- Modify: `apps/web/app/[locale]/(auth)/register/page.tsx`
- Modify: `apps/web/app/[locale]/(auth)/login/login-form.tsx`
- Modify: `apps/web/app/[locale]/(auth)/register/register-form.tsx`

- [ ] **Step 1: Auth layout dark shell**

```tsx
import { Spotlight } from "@/components/marketing/effects/spotlight";
import { BackgroundBeams } from "@/components/marketing/effects/background-beams";
import { Link } from "@/i18n/routing";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--bg-dark)] px-4 py-12 text-white">
      <Spotlight className="opacity-70" />
      <BackgroundBeams className="opacity-50" />
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[var(--surface-dark)]/90 p-8 backdrop-blur">
        <Link href="/" className="font-display mb-6 block text-center text-2xl font-semibold text-white">
          GroundFAQ
        </Link>
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Swap forms to shadcn Input/Label/Button**

Keep `useActionState` + `loginAction` / `registerAction` unchanged. Only chrome classes change. Error text: `text-[var(--unknown)]`.

- [ ] **Step 3: Update login/register page text colors for dark**

Replace `text-slate-*` / `text-teal-*` with white / lime link styles.

- [ ] **Step 4: Verify**

```bash
curl -s -m 30 -o /dev/null -w "login:%{http_code}\n" http://localhost:3332/en/login
curl -s -m 30 -o /dev/null -w "register:%{http_code}\n" http://localhost:3332/en/register
```

- [ ] **Step 5: Commit**

```bash
git add apps/web/app/[locale]/\(auth\)
git commit -m "style(web): Evidence Theater dark auth shell"
```

---

### Task 10: Polish, PL check, spec status, final verify

**Files:**
- Modify: `docs/superpowers/specs/2026-07-29-evidence-theater-redesign.md` (status → Implemented)
- Optionally tweak copy in `messages/*.json` only if needed for tone

- [ ] **Step 1: Full route smoke**

```bash
for p in /en /en/pricing /en/demo /en/login /en/register /pl; do
  curl -s -m 45 -o /dev/null -w "$p %{http_code}\n" "http://localhost:3332$p"
done
```

Expected: all `200` (logged-out).

- [ ] **Step 2: Chat still works from hero path**

Same curl as Task 5 Step 2.

- [ ] **Step 3: Mark spec implemented + commit**

```bash
# status line -> Implemented
git add docs/superpowers/specs/2026-07-29-evidence-theater-redesign.md apps/web/messages
git commit -m "docs: mark Evidence Theater redesign implemented"
```

---

## Spec coverage checklist

| Spec requirement | Task |
| --- | --- |
| Dark hero + light below | 1, 6, 7 |
| Electric lime accent | 1, 3, 5, 9 |
| Fireworks (spotlight/beams/border) | 4, 6 |
| Live chat stage | 5, 6, 7 |
| Conversion sections | 7 |
| Pricing + demo | 8 |
| Auth dark shell | 9 |
| shadcn + motion | 2, 3, 4 |
| reduced-motion | 1, 6 |
| EN/PL | 7 (reuse keys), 10 |
| No chat API change | 5 |
| No dashboard redesign | (out of scope) |

## Self-review notes

- No TBD placeholders in tasks.
- `BorderBeam` prefers CSS `@property` in `globals.css` if styled-jsx is unavailable — Task 4 calls this out.
- Button `secondary` is for dark hero; `ghost` for light sections — section CTAs must pick the right variant.
- Dashboard stays slate until a later project.

---

## Execution handoff

Plan complete and saved to `docs/superpowers/plans/2026-07-29-evidence-theater-redesign.md`. Two execution options:

**1. Subagent-Driven (recommended)** — fresh subagent per task, review between tasks  
**2. Inline Execution** — execute tasks in this session with checkpoints  

Which approach?
