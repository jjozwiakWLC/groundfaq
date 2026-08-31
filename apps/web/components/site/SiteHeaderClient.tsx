"use client";

import { useEffect, useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { BrandMark } from "./BrandMark";
import { cn } from "@/lib/utils";

type NavItem = {
  label?: string | null;
  href?: string | null;
  children?: NavItem[] | null;
};

export function SiteHeaderClient({
  brandName,
  nav,
  locale: _locale,
  isLoggedIn,
}: {
  brandName: string;
  nav: NavItem[];
  locale: Locale;
  isLoggedIn: boolean;
}) {
  const t = useTranslations("Marketing.nav");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[var(--ink)] bg-[var(--paper)]/92 backdrop-blur-[2px]">
        <div className="frame flex items-center justify-between gap-4 py-3">
          <BrandMark name={brandName} />

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            {nav.map((item) =>
              item.children && item.children.length > 0 ? (
                <NavDropdown key={item.label ?? item.href} item={item} />
              ) : (
                <Link
                  key={item.href ?? item.label}
                  href={(item.href ?? "/") as "/"}
                  className="px-3 py-2 text-[13px] text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            {isLoggedIn ? (
              <Button asChild size="sm">
                <Link href="/dashboard">{t("dashboard")}</Link>
              </Button>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-[13px] text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
                >
                  {t("login")}
                </Link>
                <Button asChild size="sm">
                  <Link href="/register">{t("register")}</Link>
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center border border-[var(--ink)] text-[var(--ink)] lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden" id="mobile-nav">
          <button
            type="button"
            className="absolute inset-0 bg-[var(--ink)]/30"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-[var(--ink)] bg-[var(--paper)]">
            <div className="flex items-center justify-between border-b border-[var(--ink)] px-5 py-4">
              <BrandMark name={brandName} />
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center border border-[var(--ink)]"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile">
              <ul className="space-y-1">
                {nav.map((item) => (
                  <MobileNavItem key={item.label ?? item.href} item={item} onNavigate={() => setOpen(false)} />
                ))}
              </ul>
            </nav>
            <div className="space-y-3 border-t border-[var(--ink)] px-5 py-5">
              {isLoggedIn ? (
                <Button asChild className="w-full">
                  <Link href="/dashboard" onClick={() => setOpen(false)}>
                    {t("dashboard")}
                  </Link>
                </Button>
              ) : (
                <div className="flex flex-col gap-2">
                  <Button asChild variant="ghost" className="w-full">
                    <Link href="/login" onClick={() => setOpen(false)}>
                      {t("login")}
                    </Link>
                  </Button>
                  <Button asChild className="w-full">
                    <Link href="/register" onClick={() => setOpen(false)}>
                      {t("register")}
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function NavDropdown({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="inline-flex items-center gap-1 px-3 py-2 text-[13px] text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {item.label}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div className="absolute left-0 top-full z-50 min-w-[12rem] border border-[var(--ink)] bg-[var(--paper)] py-1">
          {(item.children ?? []).map((child) => (
            <Link
              key={child.href ?? child.label}
              href={(child.href ?? "/") as "/"}
              className="block px-4 py-2 text-[13px] text-[var(--muted)] transition-colors hover:bg-[var(--paper-deep)] hover:text-[var(--ink)]"
            >
              {child.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function MobileNavItem({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = item.children && item.children.length > 0;

  if (!hasChildren) {
    return (
      <li>
        <Link
          href={(item.href ?? "/") as "/"}
          className="block px-3 py-2.5 text-sm font-medium text-[var(--ink)] hover:bg-[var(--paper-deep)]"
          onClick={onNavigate}
        >
          {item.label}
        </Link>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        className="flex w-full items-center justify-between px-3 py-2.5 text-sm font-medium text-[var(--ink)] hover:bg-[var(--paper-deep)]"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        {item.label}
        <ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} />
      </button>
      {expanded ? (
        <ul className="ml-3 mt-1 space-y-1 border-l border-[var(--rule)] pl-3">
          {(item.children ?? []).map((child) => (
            <li key={child.href ?? child.label}>
              <Link
                href={(child.href ?? "/") as "/"}
                className="block px-3 py-2 text-sm text-[var(--muted)] hover:bg-[var(--paper-deep)] hover:text-[var(--ink)]"
                onClick={onNavigate}
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
