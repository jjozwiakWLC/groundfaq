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
    <nav className="flex flex-wrap gap-1 border-b border-slate-200 pb-4">
      {links.map(({ href, key }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              active
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {t(key)}
          </Link>
        );
      })}
    </nav>
  );
}
