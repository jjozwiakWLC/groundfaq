"use client";

import { motion, useReducedMotion } from "motion/react";

export function ProblemSection({
  title,
  lede,
  item1Title,
  item1Body,
  item2Title,
  item2Body,
}: {
  title: string;
  lede: string;
  item1Title: string;
  item1Body: string;
  item2Title: string;
  item2Body: string;
}) {
  const reduce = useReducedMotion();
  const reveal = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-80px" },
        transition: { duration: 0.5 },
      };

  return (
    <motion.section id="problem" className="border-t border-[var(--border-light)] py-16" {...reveal}>
      <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{title}</h2>
      <p className="mt-3 max-w-2xl text-[var(--muted-on-light)]">{lede}</p>
      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <div>
          <h3 className="font-display text-lg tracking-tight text-[var(--ink)]">
            <span className="mr-2 text-[var(--lime-ink)]" aria-hidden>
              <span className="inline-block h-2 w-2 rounded-full bg-[var(--lime)] align-middle" />
            </span>
            {item1Title}
          </h3>
          <p className="mt-2 text-[var(--muted-on-light)]">{item1Body}</p>
        </div>
        <div>
          <h3 className="font-display text-lg tracking-tight text-[var(--ink)]">
            <span className="mr-2 text-[var(--lime-ink)]" aria-hidden>
              <span className="inline-block h-2 w-2 rounded-full bg-[var(--lime)] align-middle" />
            </span>
            {item2Title}
          </h3>
          <p className="mt-2 text-[var(--muted-on-light)]">{item2Body}</p>
        </div>
      </div>
    </motion.section>
  );
}
