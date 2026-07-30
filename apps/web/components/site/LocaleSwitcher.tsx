"use client";

import { Link, usePathname } from "@/i18n/routing";
import { locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function LocaleSwitcher({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <div className={cn("flex items-center gap-1 text-xs font-medium", className)}>
      {locales.map((l, i) => (
        <span key={l} className="flex items-center gap-1">
          {i > 0 ? <span className="text-[var(--border)]">|</span> : null}
          <Link
            href={pathname}
            locale={l}
            className={cn(
              "rounded px-1.5 py-0.5 uppercase tracking-wide transition-colors",
              l === locale
                ? "bg-[var(--blue)]/10 text-[var(--blue)]"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            )}
            aria-current={l === locale ? "true" : undefined}
          >
            {l}
          </Link>
        </span>
      ))}
    </div>
  );
}
