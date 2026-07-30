import { RevealSection } from "./RevealSection";

const PROOF_ITEMS = [
  {
    status: "confirmed" as const,
    label: "Confirmed",
    title: "Sources only",
    body: "Answers stay inside what you published — with clickable citations.",
  },
  {
    status: "partial" as const,
    label: "Partial",
    title: "Honest confidence",
    body: "Partial matches are flagged so visitors know what is and is not covered.",
  },
  {
    status: "unknown" as const,
    label: "Unknown",
    title: "Leads when unsure",
    body: "Unknown turns into a capture form, not a fabricated policy.",
  },
];

const STATUS_CLASS = {
  confirmed: "bg-[var(--blue)]/10 text-[var(--blue)]",
  partial: "bg-[var(--partial)]/10 text-[var(--partial)]",
  unknown: "bg-[var(--unknown)]/10 text-[var(--unknown)]",
};

export function ProofPanel({
  heading,
  subcopy,
}: {
  heading?: string | null;
  subcopy?: string | null;
}) {
  return (
    <RevealSection id="proof" className="border-t border-[var(--border)] py-16">
      <div className="mx-auto max-w-6xl px-5">
        {heading ? (
          <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{heading}</h2>
        ) : (
          <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">
            Proof in every reply
          </h2>
        )}
        {subcopy ? (
          <p className="mt-3 max-w-2xl text-[var(--muted)]">{subcopy}</p>
        ) : (
          <p className="mt-3 max-w-2xl text-[var(--muted)]">
            Status badges and source links make confidence visible — to your visitor and to you.
          </p>
        )}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PROOF_ITEMS.map((item) => (
            <div
              key={item.status}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STATUS_CLASS[item.status]}`}
              >
                {item.label}
              </span>
              <h3 className="mt-4 font-display text-lg tracking-tight text-[var(--ink)]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}
