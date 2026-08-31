import { RevealSection } from "./RevealSection";

export function Steps({
  heading,
  items,
}: {
  heading?: string | null;
  items?: Array<{ title?: string | null; body?: string | null }> | null;
}) {
  if (!items?.length) return null;

  return (
    <RevealSection className="border-t border-[var(--ink)] py-20">
      <div className="frame">
        {heading ? <h2 className="display text-4xl">{heading}</h2> : null}
        <ol className="mt-10">
          {items.map((item, index) => (
            <li
              key={item.title}
              className="grid gap-3 border-l border-[var(--ink)] py-6 pl-6 md:grid-cols-[5rem_1fr] md:gap-10"
            >
              <span className="font-mono text-xs tracking-[0.16em] text-[var(--stamp)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-2xl tracking-tight text-[var(--ink)]">
                  {item.title}
                </h3>
                {item.body ? (
                  <p className="mt-2 max-w-2xl text-[var(--muted)]">{item.body}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </RevealSection>
  );
}
