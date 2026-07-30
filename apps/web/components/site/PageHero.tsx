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
}: {
  brandName: string;
  headline?: string | null;
  subcopy?: string | null;
  primaryCta?: Cta | null;
  secondaryCta?: Cta | null;
  chat?: React.ReactNode;
  disclosure?: React.ReactNode;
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
    <section className="border-b border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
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
              className="mt-4 max-w-[22ch] font-display text-2xl font-medium tracking-tight text-[var(--ink)] md:text-3xl"
            >
              {headline}
            </motion.h1>
          ) : null}
          {subcopy ? (
            <motion.p {...fade(0.18)} className="mt-4 max-w-md text-base text-[var(--muted)]">
              {subcopy}
            </motion.p>
          ) : null}
          {primaryCta?.label || secondaryCta?.label ? (
            <motion.div {...fade(0.26)} className="mt-8 flex flex-wrap gap-3">
              {primaryCta?.label && primaryCta.href ? (
                <Button asChild>
                  <Link href={primaryCta.href as "/"}>{primaryCta.label}</Link>
                </Button>
              ) : null}
              {secondaryCta?.label && secondaryCta.href ? (
                <Button asChild variant="secondary">
                  <Link href={secondaryCta.href as "/"}>{secondaryCta.label}</Link>
                </Button>
              ) : null}
            </motion.div>
          ) : null}
        </div>

        {chat ? (
          <motion.div {...fade(0.34)}>
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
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
