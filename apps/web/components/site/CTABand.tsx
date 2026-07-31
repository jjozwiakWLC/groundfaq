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
    <RevealSection className="border-t border-[var(--border)] py-16">
      <div className="mx-auto max-w-6xl px-5">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-8 py-12 text-center">
          <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">{heading}</h2>
          {subcopy ? (
            <p className="mx-auto mt-3 max-w-2xl text-[var(--muted)]">{subcopy}</p>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {primaryCta?.label && primaryCta.href ? (
              <Button asChild>
                <Link href={primaryCta.href as "/"} data-cta="start-free">
                  {primaryCta.label}
                </Link>
              </Button>
            ) : null}
            {secondaryCta?.label && secondaryCta.href ? (
              secondaryCta.href.startsWith("#") ? (
                <Button asChild variant="secondary">
                  <a href={secondaryCta.href} data-cta="try-demo">
                    {secondaryCta.label}
                  </a>
                </Button>
              ) : (
                <Button asChild variant="secondary">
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
