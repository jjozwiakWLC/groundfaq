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
