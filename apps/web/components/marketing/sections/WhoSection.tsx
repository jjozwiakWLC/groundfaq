"use client";

import { motion, useReducedMotion } from "motion/react";

export function WhoSection({
  title,
  lede,
  who1,
  who2,
  who3,
  who4,
}: {
  title: string;
  lede: string;
  who1: string;
  who2: string;
  who3: string;
  who4: string;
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

  const items = [who1, who2, who3, who4];

  return (
    <motion.section id="who" className="border-t border-[var(--border-light)] py-16" {...reveal}>
      <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{title}</h2>
      <p className="mt-3 max-w-2xl text-[var(--muted-on-light)]">{lede}</p>
      <ul className="mt-10 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-[var(--ink)]">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--lime)]" aria-hidden />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
