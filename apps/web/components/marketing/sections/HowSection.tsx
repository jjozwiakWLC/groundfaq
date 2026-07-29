"use client";

import { motion, useReducedMotion } from "motion/react";

export function HowSection({
  title,
  lede,
  step1Title,
  step1Body,
  step2Title,
  step2Body,
  step3Title,
  step3Body,
}: {
  title: string;
  lede: string;
  step1Title: string;
  step1Body: string;
  step2Title: string;
  step2Body: string;
  step3Title: string;
  step3Body: string;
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

  const steps = [
    { n: "01", title: step1Title, body: step1Body },
    { n: "02", title: step2Title, body: step2Body },
    { n: "03", title: step3Title, body: step3Body },
  ];

  return (
    <motion.section id="how" className="border-t border-[var(--border-light)] py-16" {...reveal}>
      <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{title}</h2>
      <p className="mt-3 max-w-2xl text-[var(--muted-on-light)]">{lede}</p>
      <ol className="mt-10 space-y-8">
        {steps.map((step) => (
          <li
            key={step.n}
            className="grid gap-2 border-l-2 border-[var(--lime)] pl-5 md:grid-cols-[4rem_1fr] md:gap-6"
          >
            <span className="font-display text-sm font-semibold tracking-widest text-[var(--muted-on-light)]">
              {step.n}
            </span>
            <div>
              <h3 className="font-display text-lg tracking-tight text-[var(--ink)]">{step.title}</h3>
              <p className="mt-2 text-[var(--muted-on-light)]">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </motion.section>
  );
}
