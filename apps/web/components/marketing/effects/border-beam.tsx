"use client";

import { cn } from "@/lib/utils";

export function BorderBeam({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative rounded-2xl p-px", className)}>
      <div
        aria-hidden
        className="et-border-beam-layer pointer-events-none absolute inset-0 rounded-2xl"
      />
      <div className="relative rounded-2xl bg-[var(--surface-dark)]">{children}</div>
    </div>
  );
}
