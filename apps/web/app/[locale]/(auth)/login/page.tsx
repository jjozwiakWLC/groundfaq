import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { LoginForm } from "./login-form";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { callbackUrl } = await searchParams;
  const t = await getTranslations("Login");

  return (
    <div>
      <h1 className="text-xl font-semibold text-[var(--ink)]">{t("title")}</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">{t("subtitle")}</p>
      <div className="mt-6">
        <LoginForm locale={locale} callbackUrl={callbackUrl} />
      </div>
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        {t("noAccount")}{" "}
        <Link
          href="/register"
          locale={locale}
          className="font-medium text-[var(--stamp)] hover:underline"
        >
          {t("register")}
        </Link>
      </p>
    </div>
  );
}
