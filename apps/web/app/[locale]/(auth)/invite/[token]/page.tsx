import { getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/routing";
import { auth } from "@/lib/auth";
import { AcceptInviteButton } from "./accept-button";

export default async function AcceptInvitePage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale, token } = await params;
  const t = await getTranslations("Dashboard.team");
  const session = await auth();

  if (!session?.user?.id) {
    return redirect({
      href: `/login?callbackUrl=/${locale}/invite/${token}`,
      locale,
    });
  }

  return (
    <div>
      <h1 className="font-display text-xl font-semibold text-[var(--ink)]">{t("acceptTitle")}</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">{t("acceptDescription")}</p>
      <div className="mt-6">
        <AcceptInviteButton token={token} locale={locale} />
      </div>
      <p className="mt-4 text-xs text-[var(--muted)]">
        <Link href="/dashboard" className="text-[var(--stamp)] underline">
          {t("backToDashboard")}
        </Link>
      </p>
    </div>
  );
}
