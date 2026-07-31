"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { updateAgentSettings, type AgentSettingsState } from "@/lib/actions/agent-settings";
import { WidgetPreview } from "@/components/dashboard/WidgetPreview";

type Props = {
  locale: string;
  strictMode: string;
  brandColor: string;
  smallTalkEnabled: boolean;
  suggestedQuestions: string[];
  citationMode: string;
  displayName: string;
  logoUrl: string;
  widgetPosition: string;
  headerSubtitle: string;
  welcomeMessage: string;
  leadFormEnabled: boolean;
  agentName: string;
};

export function AgentSettingsForm({
  locale,
  strictMode,
  brandColor,
  smallTalkEnabled,
  suggestedQuestions,
  citationMode,
  displayName,
  logoUrl,
  widgetPosition,
  headerSubtitle,
  welcomeMessage,
  leadFormEnabled,
  agentName,
}: Props) {
  const t = useTranslations("Dashboard.settings");
  const [color, setColor] = useState(brandColor);
  const [previewName, setPreviewName] = useState(displayName || agentName);
  const [previewSubtitle, setPreviewSubtitle] = useState(headerSubtitle);
  const [previewPosition, setPreviewPosition] = useState(widgetPosition);
  const [previewLogo, setPreviewLogo] = useState(logoUrl);
  const [state, action, pending] = useActionState<AgentSettingsState, FormData>(
    updateAgentSettings,
    undefined
  );

  return (
    <form action={action} className="space-y-10">
      <input type="hidden" name="locale" value={locale} />

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">{t("appearanceSection")}</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium text-slate-700">
                {t("displayName")}
              </label>
              <input
                id="displayName"
                name="displayName"
                type="text"
                defaultValue={displayName}
                onChange={(e) => setPreviewName(e.target.value || agentName)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="headerSubtitle" className="block text-sm font-medium text-slate-700">
                {t("headerSubtitle")}
              </label>
              <input
                id="headerSubtitle"
                name="headerSubtitle"
                type="text"
                defaultValue={headerSubtitle}
                onChange={(e) => setPreviewSubtitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="logoUrl" className="block text-sm font-medium text-slate-700">
                {t("logoUrl")}
              </label>
              <input
                id="logoUrl"
                name="logoUrl"
                type="url"
                defaultValue={logoUrl}
                placeholder="https://"
                onChange={(e) => setPreviewLogo(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <p className="mt-1 text-xs text-slate-500">{t("logoUrlHint")}</p>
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
                  className="w-28 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="widgetPosition" className="block text-sm font-medium text-slate-700">
                {t("widgetPosition")}
              </label>
              <select
                id="widgetPosition"
                name="widgetPosition"
                defaultValue={widgetPosition}
                onChange={(e) => setPreviewPosition(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="bottom-right">{t("positionBottomRight")}</option>
                <option value="bottom-left">{t("positionBottomLeft")}</option>
              </select>
            </div>
          </div>
          <WidgetPreview
            displayName={previewName}
            headerSubtitle={previewSubtitle}
            brandColor={color}
            logoUrl={previewLogo}
            widgetPosition={previewPosition}
          />
        </div>
      </section>

      <section className="space-y-4 border-t border-slate-200 pt-8">
        <h2 className="text-lg font-semibold text-slate-900">{t("behaviorSection")}</h2>

        <div>
          <label htmlFor="strictMode" className="block text-sm font-medium text-slate-700">
            {t("strictMode")}
          </label>
          <select
            id="strictMode"
            name="strictMode"
            defaultValue={strictMode}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="loose">{t("strictLoose")}</option>
            <option value="balanced">{t("strictBalanced")}</option>
            <option value="strict">{t("strictStrict")}</option>
            <option value="quotes_only">{t("strictQuotesOnly")}</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">{t("strictModeHint")}</p>
        </div>

        <div>
          <label htmlFor="citationMode" className="block text-sm font-medium text-slate-700">
            {t("citationMode")}
          </label>
          <select
            id="citationMode"
            name="citationMode"
            defaultValue={citationMode}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="off">{t("citationOff")}</option>
            <option value="collapsed">{t("citationCollapsed")}</option>
            <option value="inline_collapsed">{t("citationInline")}</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">{t("citationModeHint")}</p>
        </div>

        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="smallTalkEnabled"
            defaultChecked={smallTalkEnabled}
            className="mt-1 h-4 w-4 rounded border-slate-300"
          />
          <span>
            <span className="block text-sm font-medium text-slate-700">{t("smallTalk")}</span>
            <span className="mt-0.5 block text-xs text-slate-500">{t("smallTalkHint")}</span>
          </span>
        </label>

        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="leadFormEnabled"
            defaultChecked={leadFormEnabled}
            className="mt-1 h-4 w-4 rounded border-slate-300"
          />
          <span>
            <span className="block text-sm font-medium text-slate-700">{t("leadForm")}</span>
            <span className="mt-0.5 block text-xs text-slate-500">{t("leadFormHint")}</span>
          </span>
        </label>

        <input type="hidden" name="languages" value="en" />
      </section>

      <section className="space-y-4 border-t border-slate-200 pt-8">
        <h2 className="text-lg font-semibold text-slate-900">{t("contentSection")}</h2>

        <div>
          <label htmlFor="welcomeMessage" className="block text-sm font-medium text-slate-700">
            {t("welcomeMessage")}
          </label>
          <textarea
            id="welcomeMessage"
            name="welcomeMessage"
            rows={3}
            defaultValue={welcomeMessage}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-slate-500">{t("welcomeMessageHint")}</p>
        </div>

        <div>
          <label htmlFor="suggestedQuestions" className="block text-sm font-medium text-slate-700">
            {t("suggestedQuestions")}
          </label>
          <textarea
            id="suggestedQuestions"
            name="suggestedQuestions"
            rows={4}
            defaultValue={suggestedQuestions.join("\n")}
            placeholder={t("suggestedQuestionsPlaceholder")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-slate-500">{t("suggestedQuestionsHint")}</p>
        </div>

        <p className="text-sm text-slate-600">
          <Link href="/dashboard/sources" locale={locale} className="text-blue-700 underline">
            {t("sourcesLink")}
          </Link>
        </p>
      </section>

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
