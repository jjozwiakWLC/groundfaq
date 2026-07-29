"use client";

import { motion, useReducedMotion } from "motion/react";
import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";

export function FinalCta({
  title,
  lede,
  ctaRegister,
  ctaDemo,
}: {
  title: string;
  lede: string;
  ctaRegister: string;
  ctaDemo: string;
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
    <motion.section className="border-t border-[var(--border-light)] py-16 text-center" {...reveal}>
      <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{title}</h2>
      <p className="mx-auto mt-3 max-w-2xl text-[var(--muted-on-light)]">{lede}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/register">{ctaRegister}</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/demo">{ctaDemo}</Link>
        </Button>
      </div>
    </motion.section>
  );
}
