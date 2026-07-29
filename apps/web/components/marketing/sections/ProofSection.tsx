"use client";

import { motion, useReducedMotion } from "motion/react";

export function ProofSection({
  title,
  lede,
  item1Title,
  item1Body,
  item2Title,
  item2Body,
  item3Title,
  item3Body,
}: {
  title: string;
  lede: string;
  item1Title: string;
  item1Body: string;
  item2Title: string;
  item2Body: string;
  item3Title: string;
  item3Body: string;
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

  const items = [
    { title: item1Title, body: item1Body },
    { title: item2Title, body: item2Body },
    { title: item3Title, body: item3Body },
  ];

  return (
    <motion.section id="proof" className="border-t border-[var(--border-light)] py-16" {...reveal}>
      <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{title}</h2>
      <p className="mt-3 max-w-2xl text-[var(--muted-on-light)]">{lede}</p>
      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {items.map((item) => (
          <div key={item.title}>
            <p className="font-display text-sm font-semibold uppercase tracking-wide text-[var(--lime-ink)]">
              <span className="mr-2 inline-block rounded bg-[var(--lime)] px-1.5 py-0.5 text-[10px]">
                ✓
              </span>
              {item.title}
            </p>
            <p className="mt-2 text-[var(--muted-on-light)]">{item.body}</p>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
