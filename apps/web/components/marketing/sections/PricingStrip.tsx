"use client";

import { motion, useReducedMotion } from "motion/react";
import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";

type Plan = {
  name: string;
  price: string;
  body: string;
  cta: string;
  href: "/register" | "/pricing";
  primary?: boolean;
};

export function PricingStrip({
  title,
  lede,
  free,
  starter,
  growth,
}: {
  title: string;
  lede: string;
  free: Plan;
  starter: Plan;
  growth: Plan;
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

  const plans = [free, starter, growth];

  return (
    <motion.section id="pricing" className="border-t border-[var(--border-light)] py-16" {...reveal}>
      <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{title}</h2>
      <p className="mt-3 max-w-2xl text-[var(--muted-on-light)]">{lede}</p>
      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {plans.map((plan) => (
          <div key={plan.name} className="flex flex-col border-t-2 border-[var(--lime)] pt-5">
            <p className="font-display text-lg tracking-tight text-[var(--ink)]">{plan.name}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-[var(--ink)]">{plan.price}</p>
            <p className="mt-3 flex-1 text-sm text-[var(--muted-on-light)]">{plan.body}</p>
            <div className="mt-6">
              <Button asChild variant={plan.primary ? "default" : "ghost"} size="sm">
                <Link href={plan.href}>{plan.cta}</Link>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
