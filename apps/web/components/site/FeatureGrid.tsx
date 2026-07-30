import { RevealSection } from "./RevealSection";

const ICONS: Record<string, string> = {
  citations: "📎",
  strict: "🛡",
  leads: "✉",
  sources: "📚",
  widget: "💬",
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
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              {item.iconKey ? (
                <span className="text-xl" aria-hidden>
                  {ICONS[item.iconKey] ?? "•"}
                </span>
              ) : null}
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
