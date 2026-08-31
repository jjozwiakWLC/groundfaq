import { Link } from "@/i18n/routing";
import { RevealSection } from "./RevealSection";

type ProofItem = {
  status?: "confirmed" | "partial" | "unknown" | string | null;
  label?: string | null;
  title?: string | null;
  body?: string | null;
};

const STAMP: Record<string, string> = {
  confirmed: "stamp stamp-confirmed",
  partial: "stamp stamp-partial",
  unknown: "stamp stamp-unknown",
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
  caption: "Proof sheet — same marks your visitors see.",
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
    <RevealSection id="proof" className="border-t border-[var(--ink)] py-20">
      <div className="frame">
        <p className="kicker">Fig. 02 · Confidence marks</p>
        <h2 className="display mt-3 text-4xl">{heading || "Proof in every reply"}</h2>
        <p className="mt-4 max-w-2xl text-[var(--muted)]">
          {subcopy ||
            "Status stamps and source numbers make confidence visible — to your visitor and to you."}
        </p>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <figure className="panel overflow-hidden">
            <figcaption className="flex items-center justify-between border-b border-[var(--rule)] bg-[var(--paper-deep)] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              {demo.caption}
              <span className="stamp stamp-confirmed">{demo.status}</span>
            </figcaption>
            <div className="space-y-4 bg-[var(--paper)] px-5 py-6">
              <div className="ml-auto max-w-[86%] border border-[var(--ink)] bg-[var(--ink)] px-3 py-2 text-sm text-[var(--paper)]">
                {demo.user}
              </div>
              <div className="mr-auto max-w-[94%] border border-[var(--rule)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--ink)]">
                <p className="leading-relaxed">
                  {demo.answer.replace("[1]", "")}
                  <span className="cite">[1]</span>
                </p>
                <details className="mt-3 border-t border-[var(--rule)] pt-2" open>
                  <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    {demo.sources}
                  </summary>
                  <ol className="mt-2 space-y-1 pl-0 text-xs text-[var(--ink)]">
                    <li>
                      <span className="cite">[1]</span> {demo.sourceTitle}
                    </li>
                  </ol>
                </details>
              </div>
              <Link
                href="/demo"
                className="inline-block font-mono text-[12px] uppercase tracking-[0.1em] text-[var(--stamp)] hover:underline"
              >
                {demo.demoLink}
              </Link>
            </div>
          </figure>

          <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {list.map((item, i) => {
              const status = item.status || "confirmed";
              return (
                <div key={`${status}-${i}`} className="py-5">
                  <span className={STAMP[status] ?? STAMP.confirmed}>{item.label}</span>
                  <h3 className="mt-3 font-display text-2xl tracking-tight text-[var(--ink)]">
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
