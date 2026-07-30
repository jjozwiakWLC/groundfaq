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
    <RevealSection className="border-t border-[var(--border)] py-16">
      <div className="mx-auto max-w-6xl px-5">
        {heading ? (
          <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{heading}</h2>
        ) : null}
        <ol className="mt-10 space-y-8">
          {items.map((item, index) => (
            <li
              key={item.title}
              className="grid gap-2 border-l-2 border-[var(--blue)] pl-5 md:grid-cols-[4rem_1fr] md:gap-6"
            >
              <span className="font-display text-sm font-semibold tracking-widest text-[var(--muted)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-lg tracking-tight text-[var(--ink)]">
                  {item.title}
                </h3>
                {item.body ? (
                  <p className="mt-2 text-[var(--muted)]">{item.body}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </RevealSection>
  );
}
