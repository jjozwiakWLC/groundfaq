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
    <RevealSection className="border-t border-[var(--ink)] py-16">
      <div className="frame">
        <div className="panel-ink px-7 py-10 sm:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--paper-deep)]">
            Free tier · Honest limits
          </p>
          <h2 className="display mt-3 text-3xl text-[var(--paper)] md:text-4xl">{heading}</h2>
          {body ? <p className="mt-3 max-w-2xl text-[var(--paper-deep)]">{body}</p> : null}
          {primaryCta?.label && primaryCta.href ? (
            <div className="mt-7">
              <Button
                asChild
                className="bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--stamp)] hover:text-[var(--stamp-ink)]"
              >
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
