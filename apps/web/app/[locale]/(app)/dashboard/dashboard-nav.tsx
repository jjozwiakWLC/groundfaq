"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";

const links = [
  { href: "/dashboard", key: "overview" as const },
  { href: "/dashboard/sources", key: "sources" as const },
  { href: "/dashboard/conversations", key: "conversations" as const },
  { href: "/dashboard/gaps", key: "gaps" as const },
  { href: "/dashboard/leads", key: "leads" as const },
  { href: "/dashboard/team", key: "team" as const },
  { href: "/dashboard/settings", key: "settings" as const },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardNav() {
  const t = useTranslations("Dashboard.nav");
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-x-1 gap-y-2 border-b border-[var(--ink)] pb-0">
      {links.map(({ href, key }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className={`-mb-px border-b-2 px-3 py-2 text-sm transition ${
              active
                ? "border-[var(--stamp)] font-semibold text-[var(--ink)]"
                : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            {t(key)}
          </Link>
        );
      })}
    </nav>
  );
}
