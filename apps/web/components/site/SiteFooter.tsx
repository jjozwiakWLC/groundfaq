import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/cms/getSiteSettings";
import { BrandMark } from "./BrandMark";

type FooterLink = { label?: string | null; href?: string | null };
type FooterColumn = { title?: string | null; links?: FooterLink[] | null };

export async function SiteFooter({ locale }: { locale: Locale }) {
  const settings = await getSiteSettings(locale);
  const t = await getTranslations({ locale, namespace: "Marketing.footer" });
  const brandName = settings.brandName ?? "GroundFAQ";
  const columns = (settings.footerColumns ?? []) as FooterColumn[];

  return (
    <footer className="border-t border-[var(--ink)] bg-[var(--paper-deep)]">
      <div className="frame py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <BrandMark name={brandName} />
            <p className="mt-4 max-w-[18rem] text-sm leading-relaxed text-[var(--muted)]">
              {t("tagline")}
            </p>
            <p className="kicker mt-6">Vol. 01 · Sources only</p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--ink)]">
                {column.title}
              </p>
              <ul className="mt-4 space-y-2">
                {(column.links ?? []).map((link) => (
                  <li key={link.href ?? link.label}>
                    <Link
                      href={(link.href ?? "/") as "/"}
                      className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--stamp)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ink)] pt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
          <p>© {new Date().getFullYear()} {brandName}</p>
          <p>Printed from your sources. Nothing invented.</p>
        </div>
      </div>
    </footer>
  );
}
