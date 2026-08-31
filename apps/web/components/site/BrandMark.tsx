import { Link } from "@/i18n/routing";

export function BrandMark({
  name = "GroundFAQ",
  href = "/",
  invert = false,
}: {
  name?: string;
  href?: "/" | "/dashboard" | "/onboarding";
  invert?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 no-underline ${
        invert ? "text-[var(--paper)]" : "text-[var(--ink)]"
      }`}
    >
      <span
        aria-hidden
        className={`grid h-8 w-8 place-items-center border font-display text-[15px] leading-none ${
          invert
            ? "border-[var(--paper)] bg-transparent"
            : "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
        }`}
      >
        [G]
      </span>
      <span className="font-display text-[1.15rem] font-medium tracking-[-0.03em]">
        {name}
      </span>
    </Link>
  );
}
