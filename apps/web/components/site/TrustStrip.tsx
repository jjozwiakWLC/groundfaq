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
    <RevealSection className="border-b border-[var(--ink)] bg-[var(--paper-deep)] py-7">
      <div className="frame">
        {heading ? <p className="kicker">{heading}</p> : null}
        {items?.length ? (
          <ul className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-2">
            {items.map((item) => (
              <li key={item.label} className="font-display text-lg tracking-tight text-[var(--ink)]">
                {item.label}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </RevealSection>
  );
}
