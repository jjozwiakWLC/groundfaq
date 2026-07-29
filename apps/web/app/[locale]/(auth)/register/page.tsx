import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { RegisterForm } from "./register-form";

type Props = { params: Promise<{ locale: string }> };

export default async function RegisterPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations("Register");

  return (
    <div>
      <h1 className="text-xl font-semibold text-white">{t("title")}</h1>
      <p className="mt-1 text-sm text-[var(--muted-on-dark)]">{t("subtitle")}</p>
      <div className="mt-6">
        <RegisterForm locale={locale} />
      </div>
      <p className="mt-6 text-center text-sm text-[var(--muted-on-dark)]">
        {t("hasAccount")}{" "}
        <Link
          href="/login"
          locale={locale}
          className="font-medium text-[var(--lime)] hover:brightness-110"
        >
          {t("signIn")}
        </Link>
      </p>
    </div>
  );
}
