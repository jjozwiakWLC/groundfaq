import { and, eq, isNull } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { memberships, tenantInvites, users } from "@groundfaq/db";
import { redirect } from "@/i18n/routing";
import { db } from "@/lib/db";
import { getDashboardContext } from "@/lib/dashboard-context";
import { InviteForm } from "./invite-form";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const ctx = await getDashboardContext();
  if (!ctx) {
    return redirect({ href: "/login", locale });
  }

  const t = await getTranslations("Dashboard.team");

  const members = await db
    .select({
      id: memberships.id,
      role: memberships.role,
      email: users.email,
      name: users.name,
    })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .where(eq(memberships.tenantId, ctx.tenantId));

  const pending = await db
    .select({
      id: tenantInvites.id,
      email: tenantInvites.email,
      role: tenantInvites.role,
      expiresAt: tenantInvites.expiresAt,
    })
    .from(tenantInvites)
    .where(and(eq(tenantInvites.tenantId, ctx.tenantId), isNull(tenantInvites.acceptedAt)));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{t("description")}</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          {t("members")}
        </h2>
        <ul className="divide-y divide-[var(--rule)] rounded-xl border border-[var(--rule)] bg-[var(--surface)]">
          {members.map((m) => (
            <li key={m.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <div>
                <p className="font-medium text-[var(--ink)]">{m.name || m.email}</p>
                <p className="text-[var(--muted)]">{m.email}</p>
              </div>
              <span className="rounded-full bg-[var(--paper-deep)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink)]">
                {m.role}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          {t("pending")}
        </h2>
        {pending.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">{t("noPending")}</p>
        ) : (
          <ul className="divide-y divide-[var(--rule)] rounded-xl border border-[var(--rule)] bg-[var(--surface)]">
            {pending.map((p) => (
              <li key={p.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="text-[var(--ink)]">{p.email}</span>
                <span className="text-xs text-[var(--muted)]">{p.role}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">
          {t("invite")}
        </h2>
        <InviteForm locale={locale} />
      </section>
    </div>
  );
}
