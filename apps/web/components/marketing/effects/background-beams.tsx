"use client";

import { cn } from "@/lib/utils";

export function BackgroundBeams({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "et-ambient pointer-events-none absolute inset-0 overflow-hidden opacity-70",
        className
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-size-[48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="absolute left-1/4 top-0 h-full w-px bg-linear-to-b from-transparent via-[var(--lime)]/40 to-transparent" />
      <div className="absolute left-2/3 top-0 h-full w-px bg-linear-to-b from-transparent via-white/20 to-transparent" />
    </div>
  );
}
