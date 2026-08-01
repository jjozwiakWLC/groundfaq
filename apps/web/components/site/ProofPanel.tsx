import { Link } from "@/i18n/routing";
import { RevealSection } from "./RevealSection";

type ProofItem = {
  status?: "confirmed" | "partial" | "unknown" | string | null;
  label?: string | null;
  title?: string | null;
  body?: string | null;
};

const STATUS_CLASS: Record<string, string> = {
  confirmed: "bg-[var(--blue)]/10 text-[var(--blue)]",
  partial: "bg-[var(--partial)]/10 text-[var(--partial)]",
  unknown: "bg-[var(--unknown)]/10 text-[var(--unknown)]",
};

const FALLBACK: ProofItem[] = [
  {
    status: "confirmed",
    label: "Confirmed",
    title: "Sources only",
    body: "Answers stay inside what you published — with clickable citations.",
  },
  {
    status: "partial",
    label: "Partial",
    title: "Honest confidence",
    body: "Partial matches are flagged so visitors know what is and is not covered.",
  },
  {
    status: "unknown",
    label: "Unknown",
    title: "Leads when unsure",
    body: "Unknown turns into a capture form, not a fabricated policy.",
  },
];

const DEMO_COPY = {
  user: "How long does shipping take?",
  answer:
    "We ship replacement parts within two business days across Poland. Express courier is available. [1]",
  status: "Confirmed",
  sources: "Sources (1)",
  sourceTitle: "Shipping & delivery FAQ",
  caption: "Citations in action — same UI your visitors see.",
  demoLink: "Ask it yourself in the live demo →",
} as const;

export function ProofPanel({
  heading,
  subcopy,
  items,
  locale: _locale = "en",
}: {
  heading?: string | null;
  subcopy?: string | null;
  items?: ProofItem[] | null;
  locale?: "en";
}) {
  const list = items?.length ? items : FALLBACK;
  const demo = DEMO_COPY;

  return (
    <RevealSection id="proof" className="border-t border-[var(--border)] py-16">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">
          {heading || "Proof in every reply"}
        </h2>
        <p className="mt-3 max-w-2xl text-[var(--muted)]">
          {subcopy ||
            "Status badges and source links make confidence visible — to your visitor and to you."}
        </p>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <figure className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
            <figcaption className="border-b border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              {demo.caption}
            </figcaption>
            <div className="space-y-3 bg-[var(--bg)] px-4 py-5">
              <div className="ml-auto max-w-[88%] rounded-xl bg-[var(--blue)] px-3 py-2 text-sm text-[var(--blue-ink)]">
                {demo.user}
              </div>
              <div className="mr-auto max-w-[92%] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--ink)]">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[var(--blue)]">
                  {demo.status}
                </span>
                <p className="leading-relaxed">{demo.answer}</p>
                <details className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] open:bg-[var(--surface)]" open>
                  <summary className="cursor-pointer px-3 py-2 text-xs font-semibold text-[var(--muted)]">
                    {demo.sources}
                  </summary>
                  <ol className="list-decimal space-y-1 px-3 pb-3 pl-7 text-xs text-[var(--ink)]">
                    <li>
                      <span className="font-medium text-[var(--blue)]">{demo.sourceTitle}</span>
                    </li>
                  </ol>
                </details>
              </div>
              <Link
                href="/demo"
                className="inline-block pt-1 text-sm font-semibold text-[var(--blue)] hover:underline"
              >
                {demo.demoLink}
              </Link>
            </div>
          </figure>

          <div className="grid gap-4">
            {list.map((item, i) => {
              const status = item.status || "confirmed";
              return (
                <div
                  key={`${status}-${i}`}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 p-5 shadow-sm backdrop-blur-sm"
                >
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STATUS_CLASS[status] ?? STATUS_CLASS.confirmed}`}
                  >
                    {item.label}
                  </span>
                  <h3 className="mt-3 font-display text-lg tracking-tight text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
