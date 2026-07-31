import type { ReactNode } from "react";
import { RevealSection } from "./RevealSection";

function IconShell({ children }: { children: ReactNode }) {
  return (
    <span
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--blue)]/10 text-[var(--blue)]"
      aria-hidden
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.75">
        {children}
      </svg>
    </span>
  );
}

const ICONS: Record<string, ReactNode> = {
  citations: (
    <IconShell>
      <path d="M9 17H7a4 4 0 0 1 0-8h2" strokeLinecap="round" />
      <path d="M15 9h2a4 4 0 0 1 0 8h-2" strokeLinecap="round" />
      <path d="M8 12h8" strokeLinecap="round" />
    </IconShell>
  ),
  strict: (
    <IconShell>
      <path d="M12 3 5 6v5c0 4.5 2.9 7.7 7 9 4.1-1.3 7-4.5 7-9V6l-7-3Z" strokeLinejoin="round" />
      <path d="m9.5 12 1.8 1.8 3.7-3.8" strokeLinecap="round" strokeLinejoin="round" />
    </IconShell>
  ),
  leads: (
    <IconShell>
      <path d="M4 6h16v12H4z" strokeLinejoin="round" />
      <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
    </IconShell>
  ),
  sources: (
    <IconShell>
      <path d="M5 4h10l4 4v12H5z" strokeLinejoin="round" />
      <path d="M14 4v4h4M8 13h8M8 17h5" strokeLinecap="round" />
    </IconShell>
  ),
  widget: (
    <IconShell>
      <path d="M5 6h14v10H9l-4 3V6Z" strokeLinejoin="round" />
      <path d="M9 11h6M9 14h4" strokeLinecap="round" />
    </IconShell>
  ),
  i18n: (
    <IconShell>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.8 3.8 5.8 3.8 9S14.5 18.2 12 21c-2.5-2.8-3.8-5.8-3.8-9S9.5 5.8 12 3Z" />
    </IconShell>
  ),
  problem: (
    <IconShell>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5" strokeLinecap="round" />
      <circle cx="12" cy="16.5" r="0.8" fill="currentColor" stroke="none" />
    </IconShell>
  ),
  product: (
    <IconShell>
      <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Z" strokeLinejoin="round" />
      <path d="M12 20v-7.5M4 8.5l8 4.5 8-4.5" strokeLinecap="round" strokeLinejoin="round" />
    </IconShell>
  ),
  customers: (
    <IconShell>
      <circle cx="9" cy="9" r="3" />
      <circle cx="16" cy="10" r="2.5" />
      <path d="M3.5 18c.8-2.4 2.8-3.5 5.5-3.5s4.7 1.1 5.5 3.5" strokeLinecap="round" />
      <path d="M14 14.2c1.6-.3 3.2.2 4.5 1.8" strokeLinecap="round" />
    </IconShell>
  ),
  email: (
    <IconShell>
      <path d="M4 6h16v12H4z" strokeLinejoin="round" />
      <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
    </IconShell>
  ),
  support: (
    <IconShell>
      <path d="M5 11a7 7 0 0 1 14 0v2a3 3 0 0 1-3 3h-1" strokeLinecap="round" />
      <path d="M5 12v2a2 2 0 0 0 2 2h1v-5H5Zm11 0h2v3a2 2 0 0 1-2 2h-1v-5Z" strokeLinejoin="round" />
    </IconShell>
  ),
  eu: (
    <IconShell>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v9M8.5 9.5l7 5M15.5 9.5l-7 5" strokeLinecap="round" />
    </IconShell>
  ),
  isolation: (
    <IconShell>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
      <path d="M14.5 7H17a1 1 0 0 1 1 1v2.5M9.5 17H7a1 1 0 0 1-1-1v-2.5" strokeLinecap="round" />
    </IconShell>
  ),
  encryption: (
    <IconShell>
      <rect x="6" y="11" width="12" height="9" rx="2" />
      <path d="M9 11V8a3 3 0 0 1 6 0v3" strokeLinecap="round" />
    </IconShell>
  ),
  privacy: (
    <IconShell>
      <path d="M12 4 5 7v4.5c0 4.2 2.8 7.3 7 8.5 4.2-1.2 7-4.3 7-8.5V7l-7-3Z" strokeLinejoin="round" />
      <path d="M12 11v3" strokeLinecap="round" />
      <circle cx="12" cy="16.2" r="0.7" fill="currentColor" stroke="none" />
    </IconShell>
  ),
};

export function FeatureGrid({
  heading,
  items,
}: {
  heading?: string | null;
  items?: Array<{
    title?: string | null;
    body?: string | null;
    iconKey?: string | null;
  }> | null;
}) {
  if (!items?.length) return null;

  return (
    <RevealSection className="border-t border-[var(--border)] py-16">
      <div className="mx-auto max-w-6xl px-5">
        {heading ? (
          <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{heading}</h2>
        ) : null}
        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.title} className="p-1">
              {item.iconKey ? ICONS[item.iconKey] ?? null : null}
              <h3 className="mt-3 font-display text-lg tracking-tight text-[var(--ink)]">
                {item.title}
              </h3>
              {item.body ? (
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{item.body}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}
