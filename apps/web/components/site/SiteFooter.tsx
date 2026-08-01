import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/cms/getSiteSettings";

type FooterLink = { label?: string | null; href?: string | null };
type FooterColumn = { title?: string | null; links?: FooterLink[] | null };

export async function SiteFooter({ locale }: { locale: Locale }) {
  const settings = await getSiteSettings(locale);
  const t = await getTranslations({ locale, namespace: "Marketing.footer" });
  const brandName = settings.brandName ?? "GroundFAQ";
  const columns = (settings.footerColumns ?? []) as FooterColumn[];

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Link
              href="/"
              className="font-display text-lg font-semibold tracking-tight text-[var(--ink)]"
            >
              {brandName}
            </Link>
            <p className="mt-3 text-sm text-[var(--muted)]">{t("tagline")}</p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-semibold text-[var(--ink)]">{column.title}</p>
              <ul className="mt-4 space-y-2">
                {(column.links ?? []).map((link) => (
                  <li key={link.href ?? link.label}>
                    <Link
                      href={(link.href ?? "/") as "/"}
                      className="text-sm text-[var(--muted)] transition-colors hover:text-[var(--blue)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted)]">
          © {new Date().getFullYear()} {brandName}
        </div>
      </div>
    </footer>
  );
}
