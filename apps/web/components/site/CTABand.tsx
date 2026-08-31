import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { RevealSection } from "./RevealSection";

type Cta = { label?: string | null; href?: string | null };

export function CTABand({
  heading,
  subcopy,
  primaryCta,
  secondaryCta,
}: {
  heading?: string | null;
  subcopy?: string | null;
  primaryCta?: Cta | null;
  secondaryCta?: Cta | null;
}) {
  if (!heading) return null;

  return (
    <RevealSection className="border-t border-[var(--ink)]">
      <div className="bg-[var(--ink)] text-[var(--paper)]">
        <div className="frame py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--paper-deep)]">
            Close the book · Or start one
          </p>
          <h2 className="display mt-3 max-w-[18ch] text-4xl text-[var(--paper)]">{heading}</h2>
          {subcopy ? (
            <p className="mt-4 max-w-2xl text-[var(--paper-deep)]">{subcopy}</p>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {primaryCta?.label && primaryCta.href ? (
              <Button
                asChild
                className="bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--stamp)] hover:text-[var(--stamp-ink)]"
              >
                <Link href={primaryCta.href as "/"} data-cta="start-free">
                  {primaryCta.label}
                </Link>
              </Button>
            ) : null}
            {secondaryCta?.label && secondaryCta.href ? (
              secondaryCta.href.startsWith("#") ? (
                <Button asChild variant="darkGhost">
                  <a href={secondaryCta.href} data-cta="try-demo">
                    {secondaryCta.label}
                  </a>
                </Button>
              ) : (
                <Button asChild variant="darkGhost">
                  <Link href={secondaryCta.href as "/"} data-cta="try-demo">
                    {secondaryCta.label}
                  </Link>
                </Button>
              )
            ) : null}
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
