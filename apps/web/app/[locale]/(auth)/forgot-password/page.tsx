import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { ForgotPasswordForm } from "./forgot-password-form";

type Props = { params: Promise<{ locale: string }> };

export default async function ForgotPasswordPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations("ForgotPassword");

  return (
    <div>
      <h1 className="text-xl font-semibold text-[var(--ink)]">{t("title")}</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">{t("subtitle")}</p>
      <div className="mt-6">
        <ForgotPasswordForm locale={locale} />
      </div>
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        <Link href="/login" locale={locale} className="font-medium text-[var(--stamp)] hover:underline">
          {t("backToLogin")}
        </Link>
      </p>
    </div>
  );
}
