"use client";

import { motion, useReducedMotion } from "motion/react";
import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";

type Cta = { label?: string | null; href?: string | null };

export function PageHero({
  brandName,
  headline,
  subcopy,
  primaryCta,
  secondaryCta,
  chat,
  disclosure,
  freemiumHint,
}: {
  brandName: string;
  headline?: string | null;
  subcopy?: string | null;
  primaryCta?: Cta | null;
  secondaryCta?: Cta | null;
  chat?: React.ReactNode;
  disclosure?: React.ReactNode;
  freemiumHint?: string | null;
}) {
  const reduce = useReducedMotion();
  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.55 },
        };

  return (
    <section className="relative overflow-hidden border-b border-[var(--border)]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_20%_10%,rgba(37,99,235,0.12),transparent_55%),radial-gradient(ellipse_70%_50%_at_90%_20%,rgba(245,158,11,0.08),transparent_50%),linear-gradient(180deg,#f7f9fc_0%,#fafafa_55%,#ffffff_100%)]"
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-2 lg:items-center lg:py-20">
        <div>
          <motion.div
            {...fade(0)}
            className="font-display text-4xl font-semibold tracking-tight text-[var(--ink)] md:text-5xl"
          >
            {brandName}
          </motion.div>
          {headline ? (
            <motion.h1
              {...fade(0.1)}
              className="mt-5 max-w-[24ch] font-display text-2xl font-medium leading-tight tracking-tight text-[var(--ink)] md:text-3xl"
            >
              {headline}
            </motion.h1>
          ) : null}
          {subcopy ? (
            <motion.p {...fade(0.18)} className="mt-4 max-w-md text-base leading-relaxed text-[var(--muted)]">
              {subcopy}
            </motion.p>
          ) : null}
          {primaryCta?.label || secondaryCta?.label ? (
            <motion.div {...fade(0.26)} className="mt-8 flex flex-wrap gap-3">
              {primaryCta?.label && primaryCta.href ? (
                <Button asChild size="lg">
                  <Link href={primaryCta.href as "/"} data-cta="start-free">
                    {primaryCta.label}
                  </Link>
                </Button>
              ) : null}
              {secondaryCta?.label && secondaryCta.href ? (
                secondaryCta.href.startsWith("#") ? (
                  <Button asChild variant="secondary" size="lg">
                    <a href={secondaryCta.href} data-cta="try-demo">
                      {secondaryCta.label}
                    </a>
                  </Button>
                ) : (
                  <Button asChild variant="secondary" size="lg">
                    <Link href={secondaryCta.href as "/"} data-cta="try-demo">
                      {secondaryCta.label}
                    </Link>
                  </Button>
                )
              ) : null}
            </motion.div>
          ) : null}
          {freemiumHint ? (
            <motion.p {...fade(0.32)} className="mt-4 text-xs text-[var(--muted)]">
              {freemiumHint}
            </motion.p>
          ) : null}
        </div>

        {chat ? (
          <motion.div {...fade(0.34)} id="live-demo" className="scroll-mt-24">
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]/90 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.35)] backdrop-blur-sm">
              {chat}
            </div>
            {disclosure ? (
              <p className="mt-3 text-sm text-[var(--muted)]">{disclosure}</p>
            ) : null}
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}
