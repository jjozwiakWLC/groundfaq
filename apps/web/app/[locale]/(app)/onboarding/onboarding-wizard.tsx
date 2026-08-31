"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WidgetInstallSnippet } from "../dashboard/widget-install-snippet";
import { completeOnboardingAction } from "@/lib/actions/onboarding";
import { analyticsEvents } from "@/lib/analytics";
import {
  getMaxPagesPerCrawl,
  PLAN_PRICES_USD_CENTS,
  type PaidPlanId,
  type PlanId,
} from "@/lib/plans";
import { OnboardingChatPreview } from "./onboarding-chat-preview";

const PAID_PLAN_OPTIONS: PaidPlanId[] = ["starter", "growth"];

type SourceRow = {
  id: string;
  url: string | null;
  status: string;
  errorMessage: string | null;
  type: string;
};

type Step = "checkout" | "url" | "processing" | "try" | "install";

const STEPS: Step[] = ["checkout", "url", "processing", "try", "install"];

export function OnboardingWizard({
  agentId,
  widgetKey,
  appUrl,
  initialPlan,
  sessionId,
  billingFlag,
  userEmail,
  tenantName,
  planAlreadyPaid = false,
  hasReadySource = false,
}: {
  agentId: string;
  widgetKey: string;
  appUrl: string;
  initialPlan: PlanId;
  sessionId?: string;
  billingFlag?: string;
  userEmail: string;
  tenantName: string;
  planAlreadyPaid?: boolean;
  hasReadySource?: boolean;
}) {
  const t = useTranslations("Onboarding");
  const tDash = useTranslations("Dashboard");
  const locale = useLocale();
  const router = useRouter();
  const plan = initialPlan;
  const [selectedPaidPlan, setSelectedPaidPlan] = useState<PaidPlanId>(
    plan === "growth" ? "growth" : "starter"
  );
  const [step, setStep] = useState<Step>(() => {
    if (hasReadySource) return "try";
    if (plan === "free" && !planAlreadyPaid) return "checkout";
    return "url";
  });
  const [url, setUrl] = useState("");
  const [source, setSource] = useState<SourceRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checkoutPending, setCheckoutPending] = useState(false);
  const [submittingUrl, setSubmittingUrl] = useState(false);
  const [completing, startComplete] = useTransition();

  const maxPages = useMemo(() => getMaxPagesPerCrawl(plan), [plan]);
  const stepIndex = stepLabelIndex(step);

  useEffect(() => {
    // Server already synced; clean the URL and celebrate if paid.
    if (!sessionId) return;
    if (plan !== "free") {
      analyticsEvents.billingSuccess(plan);
      setStep("url");
    }
    router.replace("/onboarding?billing=success");
  }, [sessionId, plan, router]);

  useEffect(() => {
    if (step !== "processing" || !source?.id) return;
    if (source.status === "ready" || source.status === "error") return;

    const timer = setInterval(() => {
      void (async () => {
        const res = await fetch(`/api/agents/${agentId}/sources`);
        if (!res.ok) return;
        const data = (await res.json()) as { sources?: SourceRow[] };
        const row = data.sources?.find((s) => s.id === source.id);
        if (row) setSource(row);
      })();
    }, 2000);

    return () => clearInterval(timer);
  }, [step, source?.id, source?.status, agentId]);

  useEffect(() => {
    if (source?.status === "ready" && (step === "processing" || step === "url")) {
      setStep("try");
    }
  }, [source?.status, step]);

  async function startCheckout(paidPlan: PaidPlanId = selectedPaidPlan) {
    setError(null);
    setCheckoutPending(true);
    analyticsEvents.checkoutStart(paidPlan);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: paidPlan, locale }),
      });
      const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!res.ok || !data?.url) {
        setError(
          data?.error === "payments_not_configured" ? t("paymentsNotConfigured") : t("checkoutError")
        );
        return;
      }
      window.location.href = data.url;
    } catch {
      setError(t("checkoutError"));
    } finally {
      setCheckoutPending(false);
    }
  }

  async function submitUrl(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmittingUrl(true);
    try {
      const res = await fetch(`/api/agents/${agentId}/sources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = (await res.json().catch(() => null)) as {
        source?: SourceRow;
        error?: string;
        max?: number;
      } | null;
      if (!res.ok || !data?.source) {
        if (data?.error === "url_source_limit") {
          setError(t("urlLimit", { max: data.max ?? 1 }));
        } else {
          setError(t("urlError"));
        }
        return;
      }
      setSource(data.source);
      setStep("processing");
    } catch {
      setError(t("urlError"));
    } finally {
      setSubmittingUrl(false);
    }
  }

  function finish() {
    startComplete(async () => {
      const result = await completeOnboardingAction();
      if (!result.ok) {
        setError(t("completeError"));
        return;
      }
      router.push("/dashboard");
    });
  }

  return (
    <div className="space-y-8">
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_0_rgba(12,15,12,0.04)]">
        <div className="border-b border-[var(--border)] bg-[linear-gradient(180deg,#fff_0%,#f7f8fa_100%)] px-5 py-5 sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="max-w-xl space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--stamp)]">
                {t("eyebrow")}
              </p>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
                {t("title")}
              </h1>
              <p className="text-sm leading-relaxed text-[var(--muted)]">{t("subtitle")}</p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-right">
              <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--muted)]">
                {t("signedInAs")}
              </p>
              <p className="mt-0.5 max-w-[16rem] truncate text-sm font-semibold text-[var(--ink)]">
                {userEmail}
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">{tenantName}</p>
              <p className="mt-1.5 text-xs font-semibold text-[var(--ink)]">
                {t("currentPlan", {
                  plan: plan === "free" ? t("plans.free.name") : t(`plans.${plan}.name`),
                })}
              </p>
            </div>
          </div>

          <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-2" aria-label={t("progressAria")}>
            {STEPS.map((key, index) => {
              const n = index + 1;
              const state =
                n < stepIndex ? "done" : n === stepIndex ? "current" : "upcoming";
              return (
                <li
                  key={key}
                  className={`relative rounded-xl border px-3 py-2.5 transition ${
                    state === "current"
                      ? "border-[var(--stamp)] bg-[var(--stamp)]/[0.06]"
                      : state === "done"
                        ? "border-emerald-200 bg-emerald-50/70"
                        : "border-[var(--border)] bg-[var(--surface)]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        state === "current"
                          ? "bg-[var(--stamp)] text-white"
                          : state === "done"
                            ? "bg-emerald-600 text-white"
                            : "bg-[var(--bg)] text-[var(--muted)]"
                      }`}
                    >
                      {state === "done" ? "✓" : n}
                    </span>
                    <span
                      className={`text-xs font-semibold sm:text-sm ${
                        state === "upcoming" ? "text-[var(--muted)]" : "text-[var(--ink)]"
                      }`}
                    >
                      {t(`steps.${key}`)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--bg)]">
            <div
              className="h-full rounded-full bg-[var(--stamp)] transition-all duration-500 ease-out"
              style={{ width: `${(stepIndex / STEPS.length) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">
            {t("progress", { step: stepIndex, total: STEPS.length })}
          </p>
        </div>

        <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="space-y-5 px-5 py-6 sm:px-8 sm:py-8">
            {billingFlag === "cancelled" && plan === "free" ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
                {t("checkoutCancelled")}
              </p>
            ) : null}
            {plan !== "free" ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
                {t("planActive", { plan: t(`plans.${plan}.name`) })}
              </p>
            ) : null}

            {step === "checkout" && plan === "free" ? (
              <section className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--ink)]">
                    {t("checkoutTitle")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{t("checkoutBody")}</p>
                </div>

                <div
                  className="grid gap-3 sm:grid-cols-2"
                  role="radiogroup"
                  aria-label={t("planPickerAria")}
                >
                  {PAID_PLAN_OPTIONS.map((paidPlan) => {
                    const selected = selectedPaidPlan === paidPlan;
                    const dollars = PLAN_PRICES_USD_CENTS[paidPlan] / 100;
                    return (
                      <button
                        key={paidPlan}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setSelectedPaidPlan(paidPlan)}
                        className={`rounded-xl border p-4 text-left transition ${
                          selected
                            ? "border-[var(--stamp)] bg-[var(--stamp)]/[0.05] ring-2 ring-[var(--stamp)]/30"
                            : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--rule)]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-[var(--ink)]">
                              {t(`plans.${paidPlan}.name`)}
                            </p>
                            {paidPlan === "growth" ? (
                              <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--stamp)]">
                                {t("plans.growth.badge")}
                              </p>
                            ) : null}
                          </div>
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? "border-[var(--stamp)] bg-[var(--stamp)]"
                                : "border-[var(--rule)] bg-[var(--surface)]"
                            }`}
                            aria-hidden
                          >
                            {selected ? (
                              <span className="h-1.5 w-1.5 rounded-full bg-[var(--surface)]" />
                            ) : null}
                          </span>
                        </div>
                        <p className="mt-3 font-display text-2xl font-semibold text-[var(--ink)]">
                          ${dollars}
                          <span className="text-sm font-sans font-medium text-[var(--muted)]">
                            /mo
                          </span>
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                          {t(`plans.${paidPlan}.bullets`)}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs text-[var(--muted)]">{t("promoHint")}</p>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button
                    size="lg"
                    disabled={checkoutPending}
                    onClick={() => void startCheckout(selectedPaidPlan)}
                  >
                    {checkoutPending
                      ? t("redirecting")
                      : t("startCheckout", { plan: t(`plans.${selectedPaidPlan}.name`) })}
                  </Button>
                  <button
                    type="button"
                    className="text-sm font-semibold text-[var(--muted)] underline-offset-4 transition hover:text-[var(--ink)] hover:underline"
                    onClick={() => setStep("url")}
                  >
                    {t("continueFree")}
                  </button>
                </div>
              </section>
            ) : null}

            {step === "url" ? (
              <section className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--ink)]">
                    {t("urlTitle")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {t("urlBody", { maxPages })}
                  </p>
                </div>
                <form onSubmit={submitUrl} className="space-y-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                      {t("urlLabel")}
                    </span>
                    <Input
                      type="url"
                      required
                      placeholder="https://example.com/faq"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      disabled={submittingUrl}
                    />
                  </label>
                  <Button type="submit" size="lg" disabled={submittingUrl || !url.trim()}>
                    {submittingUrl ? t("queuing") : t("startCrawl")}
                  </Button>
                </form>
              </section>
            ) : null}

            {step === "processing" && source ? (
              <section className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--ink)]">
                    {t("processingTitle")}
                  </h2>
                  {source.url ? (
                    <p className="mt-2 truncate text-sm text-[var(--muted)]">{source.url}</p>
                  ) : null}
                </div>
                <StatusBlock
                  status={source.status}
                  errorMessage={source.errorMessage}
                  queued={t("statusQueued")}
                  crawling={t("statusCrawling")}
                  ready={t("statusReady")}
                  errorLabel={t("statusError")}
                />
                {source.status === "error" ? (
                  <Button variant="secondary" onClick={() => setStep("url")}>
                    {t("retryUrl")}
                  </Button>
                ) : null}
                {source.status === "ready" ? (
                  <Button onClick={() => setStep("try")}>{t("continueTry")}</Button>
                ) : null}
              </section>
            ) : null}

            {step === "try" ? (
              <section className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--ink)]">
                    {t("tryTitle")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{t("tryBody")}</p>
                </div>
                <OnboardingChatPreview
                  widgetKey={widgetKey}
                  agentId={agentId}
                  brandName={tenantName}
                />
                <Button size="lg" onClick={() => setStep("install")}>
                  {t("continueInstall")}
                </Button>
              </section>
            ) : null}

            {step === "install" ? (
              <section className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-semibold tracking-tight text-[var(--ink)]">
                    {t("installTitle")}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{t("installBody")}</p>
                </div>
                <WidgetInstallSnippet
                  appUrl={appUrl}
                  widgetKey={widgetKey}
                  copyLabel={tDash("copySnippet")}
                  copiedLabel={tDash("copiedSnippet")}
                />
                <Button size="lg" disabled={completing} onClick={finish}>
                  {completing ? t("finishing") : t("goDashboard")}
                </Button>
              </section>
            ) : null}

            {error ? (
              <p
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                role="alert"
              >
                {error}
              </p>
            ) : null}
          </div>

          <aside className="border-t border-[var(--border)] bg-[var(--bg)] px-5 py-6 sm:px-6 lg:border-l lg:border-t-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              {t("tipsTitle")}
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--muted)]">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--stamp)]" />
                <span>{t(`tips.${step}`)}</span>
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--border)]" />
                <span>{t("tips.always")}</span>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
}

function stepLabelIndex(step: Step): number {
  const idx = STEPS.indexOf(step);
  return idx >= 0 ? idx + 1 : 1;
}

function StatusBlock({
  status,
  errorMessage,
  queued,
  crawling,
  ready,
  errorLabel,
}: {
  status: string;
  errorMessage: string | null;
  queued: string;
  crawling: string;
  ready: string;
  errorLabel: string;
}) {
  if (status === "pending") {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)]">
        {queued}
      </div>
    );
  }
  if (status === "crawling") {
    return (
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3">
        <p className="text-sm font-medium text-[var(--ink)]">{crawling}</p>
        <div className="h-2 overflow-hidden rounded-full bg-[var(--surface)]">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-[var(--stamp)]" />
        </div>
      </div>
    );
  }
  if (status === "ready") {
    return (
      <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
        {ready}
      </p>
    );
  }
  if (status === "error") {
    return (
      <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {errorLabel}
        {errorMessage ? ` — ${errorMessage}` : ""}
      </p>
    );
  }
  return <p className="text-sm text-[var(--muted)]">{status}</p>;
}
