"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { updateAgentSettings, type AgentSettingsState } from "@/lib/actions/agent-settings";

type Props = {
  locale: string;
  strictMode: string;
  brandColor: string;
};

export function AgentSettingsForm({ locale, strictMode, brandColor }: Props) {
  const t = useTranslations("Dashboard.settings");
  const [color, setColor] = useState(brandColor);
  const [state, action, pending] = useActionState<AgentSettingsState, FormData>(
    updateAgentSettings,
    undefined
  );

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="locale" value={locale} />

      <div>
        <label htmlFor="strictMode" className="block text-sm font-medium text-slate-700">
          {t("strictMode")}
        </label>
        <select
          id="strictMode"
          name="strictMode"
          defaultValue={strictMode}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
        >
          <option value="loose">{t("strictLoose")}</option>
          <option value="balanced">{t("strictBalanced")}</option>
          <option value="strict">{t("strictStrict")}</option>
          <option value="quotes_only">{t("strictQuotesOnly")}</option>
        </select>
        <p className="mt-1 text-xs text-slate-500">{t("strictModeHint")}</p>
      </div>

      <div>
        <label htmlFor="brandColorText" className="block text-sm font-medium text-slate-700">
          {t("brandColor")}
        </label>
        <div className="mt-1 flex items-center gap-3">
          <input
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            className="h-10 w-14 cursor-pointer rounded border border-slate-300 bg-white p-1"
            aria-label={t("brandColor")}
          />
          <input
            id="brandColorText"
            name="brandColor"
            type="text"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            pattern="^#[0-9A-Fa-f]{6}$"
            required
            className="w-28 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
          />
        </div>
      </div>

      {state?.error ? <p className="text-sm text-red-600">{t("error")}</p> : null}
      {state?.success ? <p className="text-sm text-emerald-600">{t("saved")}</p> : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
      >
        {pending ? t("saving") : t("save")}
      </button>
    </form>
  );
}
