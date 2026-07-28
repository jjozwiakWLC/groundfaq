"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { registerAction, type RegisterState } from "@/lib/actions/register";

const inputClass =
  "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600";

export function RegisterForm({ locale }: { locale: string }) {
  const t = useTranslations("Register");
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(
    registerAction,
    undefined
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <div>
        <label htmlFor="companyName" className="block text-sm font-medium text-slate-700">
          {t("companyName")}
        </label>
        <input id="companyName" name="companyName" type="text" required minLength={2} className={inputClass} />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700">
          {t("email")}
        </label>
        <input id="email" name="email" type="email" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-700">
          {t("password")}
        </label>
        <input id="password" name="password" type="password" required minLength={8} className={inputClass} />
      </div>
      {state?.error ? (
        <p className="text-sm text-red-600">
          {state.error === "exists" ? t("errorExists") : t("errorGeneric")}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:opacity-60"
      >
        {t("submit")}
      </button>
    </form>
  );
}
