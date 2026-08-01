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
    <RevealSection id="pricing" className="border-t border-[var(--border)] py-16">
      <div className="mx-auto max-w-6xl px-5">
        {heading ? (
          <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{heading}</h2>
        ) : null}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col rounded-2xl border p-6 ${
                plan.highlighted
                  ? "border-[var(--blue)] bg-[var(--blue)]/5 shadow-sm"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              <p className="font-display text-lg tracking-tight text-[var(--ink)]">{plan.name}</p>
              <p className="mt-2 font-display text-3xl font-semibold text-[var(--ink)]">
                {plan.price?.startsWith("$") ? plan.price : `$${plan.price}`}
                {plan.period ? (
                  <span className="text-base font-normal text-[var(--muted)]">{plan.period}</span>
                ) : null}
              </p>
              {plan.description ? (
                <p className="mt-3 text-sm text-[var(--muted)]">{plan.description}</p>
              ) : null}
              {plan.features?.length ? (
                <ul className="mt-5 flex-1 space-y-2 text-sm text-[var(--muted)]">
                  {plan.features.map((f) => (
                    <li key={f.feature} className="flex gap-2">
                      <span className="text-[var(--blue)]" aria-hidden>
                        ✓
                      </span>
                      {f.feature}
                    </li>
                  ))}
                </ul>
              ) : null}
              {plan.cta?.label && plan.cta.href ? (
                <div className="mt-6">
                  <Button asChild variant={plan.highlighted ? "default" : "ghost"} size="sm">
                    <Link href={plan.cta.href as "/"}>{plan.cta.label}</Link>
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-[var(--muted)]">
          Cancel anytime · No credit card required for Free · Your content stays yours
        </p>
      </div>
    </RevealSection>
  );
}
