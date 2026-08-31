import { RevealSection } from "./RevealSection";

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
    <RevealSection className="border-t border-[var(--ink)] py-20">
      <div className="frame">
        {heading ? <h2 className="display text-4xl">{heading}</h2> : null}
        <ol className="mt-10 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
          {items.map((item, index) => (
            <li
              key={item.title}
              className="grid gap-4 py-7 md:grid-cols-[4.5rem_minmax(0,16rem)_1fr] md:items-baseline"
            >
              <span className="font-mono text-xs tracking-[0.14em] text-[var(--stamp)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-2xl tracking-tight text-[var(--ink)]">
                {item.title}
              </h3>
              {item.body ? (
                <p className="max-w-xl text-[15px] leading-relaxed text-[var(--muted)]">
                  {item.body}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </RevealSection>
  );
}
