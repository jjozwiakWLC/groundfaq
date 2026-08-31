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
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.5 },
        };

  return (
    <section className="relative overflow-hidden border-b border-[var(--ink)]">
      <div
        className="pointer-events-none absolute inset-y-0 left-[max(0px,calc(50%-36rem))] hidden w-px bg-[var(--rule)] lg:block"
        aria-hidden
      />
      <div className="frame relative grid gap-12 py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:py-24">
        <div>
          <motion.p {...fade(0)} className="kicker">
            Vol. 01 · {brandName}
          </motion.p>
          {headline ? (
            <motion.h1
              {...fade(0.08)}
              className="display mt-5 max-w-[16ch] text-[2.6rem] sm:text-5xl lg:text-[3.4rem]"
            >
              {headline}
            </motion.h1>
          ) : (
            <motion.h1 {...fade(0.08)} className="display mt-5 text-5xl">
              {brandName}
            </motion.h1>
          )}
          {subcopy ? (
            <motion.p
              {...fade(0.16)}
              className="mt-6 max-w-[38rem] text-[1.05rem] leading-[1.55] text-[var(--muted)]"
            >
              {subcopy}
            </motion.p>
          ) : null}
          {primaryCta?.label || secondaryCta?.label ? (
            <motion.div {...fade(0.24)} className="mt-9 flex flex-wrap gap-3">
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
            <motion.p {...fade(0.3)} className="mt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              {freemiumHint}
            </motion.p>
          ) : null}
        </div>

        {chat ? (
          <motion.div {...fade(0.2)} id="live-demo" className="scroll-mt-24">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="kicker">Exhibit A · Live proof</p>
              <span className="stamp stamp-confirmed">Cited</span>
            </div>
            <div className="panel overflow-hidden">{chat}</div>
            {disclosure ? (
              <p className="mt-3 font-mono text-[11px] leading-relaxed text-[var(--muted)]">
                {disclosure}
              </p>
            ) : null}
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}
