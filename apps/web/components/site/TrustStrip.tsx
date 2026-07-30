import { RevealSection } from "./RevealSection";

export function TrustStrip({
  heading,
  items,
}: {
  heading?: string | null;
  items?: Array<{ label?: string | null }> | null;
}) {
  if (!items?.length && !heading) return null;

  return (
    <RevealSection className="border-b border-[var(--border)] bg-[var(--surface)] py-8">
      <div className="mx-auto max-w-6xl px-5 text-center">
        {heading ? (
          <p className="text-sm font-medium uppercase tracking-wide text-[var(--muted)]">
            {heading}
          </p>
        ) : null}
        {items?.length ? (
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {items.map((item) => (
              <li
                key={item.label}
                className="text-sm font-semibold text-[var(--ink)]"
              >
                {item.label}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </RevealSection>
  );
}
