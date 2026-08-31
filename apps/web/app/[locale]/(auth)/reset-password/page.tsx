import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { ResetPasswordForm } from "./reset-password-form";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
};

export default async function ResetPasswordPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { token } = await searchParams;
  const t = await getTranslations("ResetPassword");

  return (
    <div>
      <h1 className="text-xl font-semibold text-[var(--ink)]">{t("title")}</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">{t("subtitle")}</p>
      <div className="mt-6">
        {token ? (
          <ResetPasswordForm locale={locale} token={token} />
        ) : (
          <p className="text-sm text-[var(--unknown)]">
            {t("errorMissingToken")}{" "}
            <Link
              href="/forgot-password"
              locale={locale}
              className="font-medium text-[var(--stamp)] hover:underline"
            >
              {t("requestNew")}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
