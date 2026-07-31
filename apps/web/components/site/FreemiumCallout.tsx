import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { RevealSection } from "./RevealSection";

type Cta = { label?: string | null; href?: string | null };

export function FreemiumCallout({
  heading,
  body,
  primaryCta,
}: {
  heading?: string | null;
  body?: string | null;
  primaryCta?: Cta | null;
}) {
  if (!heading) return null;

  return (
    <RevealSection className="border-t border-[var(--border)] py-14">
      <div className="mx-auto max-w-6xl px-5">
        <div className="relative overflow-hidden rounded-2xl border border-[var(--blue)]/20 bg-[var(--blue)]/[0.06] px-8 py-10">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[var(--blue)]/10 blur-3xl"
            aria-hidden
          />
          <h2 className="relative font-display text-2xl tracking-tight text-[var(--ink)] md:text-3xl">
            {heading}
          </h2>
          {body ? (
            <p className="relative mt-3 max-w-2xl text-[var(--muted)]">{body}</p>
          ) : null}
          {primaryCta?.label && primaryCta.href ? (
            <div className="relative mt-6">
              <Button asChild>
                <Link href={primaryCta.href as "/"} data-cta="start-free">
                  {primaryCta.label}
                </Link>
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </RevealSection>
  );
}
