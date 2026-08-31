import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { RevealSection } from "./RevealSection";

type Plan = {
  name?: string | null;
  price?: string | null;
  period?: string | null;
  description?: string | null;
  features?: Array<{ feature?: string | null }> | null;
  cta?: { label?: string | null; href?: string | null } | null;
  highlighted?: boolean | null;
};

export function PricingTable({
  heading,
  plans,
}: {
  heading?: string | null;
  plans?: Plan[] | null;
}) {
  if (!plans?.length) return null;

  return (
    <RevealSection id="pricing" className="border-t border-[var(--ink)] py-20">
      <div className="frame">
        {heading ? <h2 className="display text-4xl">{heading}</h2> : null}
        <div className="mt-10 overflow-hidden border border-[var(--ink)]">
          <div className="grid lg:grid-cols-3">
            {plans.map((plan, index) => (
              <div
                key={plan.name}
                className={`flex flex-col p-7 ${
                  index > 0 ? "border-t border-[var(--rule)] lg:border-l lg:border-t-0" : ""
                } ${plan.highlighted ? "bg-[var(--ink)] text-[var(--paper)]" : "bg-[var(--surface)]"}`}
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] opacity-70">
                  {plan.highlighted ? "Recommended" : `Tariff ${String(index + 1).padStart(2, "0")}`}
                </p>
                <p className="mt-3 font-display text-2xl tracking-tight">{plan.name}</p>
                <p className="mt-3 font-display text-4xl">
                  {plan.price?.startsWith("$") ? plan.price : `$${plan.price}`}
                  {plan.period ? (
                    <span className="ml-1 font-sans text-sm font-normal opacity-70">
                      {plan.period}
                    </span>
                  ) : null}
                </p>
                {plan.description ? (
                  <p className="mt-3 text-sm opacity-80">{plan.description}</p>
                ) : null}
                {plan.features?.length ? (
                  <ul className="mt-6 flex-1 space-y-2 text-sm">
                    {plan.features.map((f) => (
                      <li key={f.feature} className="flex gap-2">
                        <span className="font-mono text-[11px] text-[var(--stamp)]" aria-hidden>
                          [+]
                        </span>
                        <span className={plan.highlighted ? "text-[var(--paper)]" : "text-[var(--muted)]"}>
                          {f.feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {plan.cta?.label && plan.cta.href ? (
                  <div className="mt-8">
                    <Button
                      asChild
                      variant={plan.highlighted ? "secondary" : "default"}
                      size="sm"
                      className={
                        plan.highlighted
                          ? "border-[var(--paper)] text-[var(--paper)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                          : undefined
                      }
                    >
                      <Link href={plan.cta.href as "/"}>{plan.cta.label}</Link>
                    </Button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
          Cancel anytime · No card for Free · Your content stays yours
        </p>
      </div>
    </RevealSection>
  );
}
