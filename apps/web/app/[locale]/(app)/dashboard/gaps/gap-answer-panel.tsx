"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { draftGapAnswer, publishGapAnswer } from "@/lib/actions/gap-answer";

type Phase = "idle" | "drafting" | "editing" | "publishing" | "published";

export function GapAnswerPanel({ gapId }: { gapId: string }) {
  const t = useTranslations("Dashboard.gaps");
  const locale = useLocale();
  const [, startTransition] = useTransition();

  const [phase, setPhase] = useState<Phase>("idle");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [hadContext, setHadContext] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const draft = () => {
    setError(null);
    setPhase("drafting");
    startTransition(async () => {
      const result = await draftGapAnswer(gapId);
      if (!result.ok) {
        setError(t("draftError"));
        setPhase("idle");
        return;
      }
      setQuestion(result.question);
      setAnswer(result.draft);
      setHadContext(result.hadContext);
      setPhase("editing");
    });
  };

  const publish = () => {
    setError(null);
    setPhase("publishing");
    startTransition(async () => {
      const result = await publishGapAnswer({ gapId, question, answer, locale });
      if (!result.ok) {
        setError(t("publishError"));
        setPhase("editing");
        return;
      }
      setPhase("published");
    });
  };

  if (phase === "published") {
    return (
      <p className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800">
        {t("published")}
      </p>
    );
  }

  if (phase === "idle" || phase === "drafting") {
    return (
      <div className="mt-3">
        <button
          type="button"
          disabled={phase === "drafting"}
          onClick={draft}
          className="rounded-full bg-[var(--ink)] px-3.5 py-1.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {phase === "drafting" ? t("drafting") : t("draftCta")}
        </button>
        {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
      </div>
    );
  }

  const busy = phase === "publishing";

  return (
    <div className="mt-4 space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
      {!hadContext ? (
        <p className="text-xs font-medium text-amber-700">{t("draftNoContext")}</p>
      ) : (
        <p className="text-xs text-[var(--muted)]">{t("draftHint")}</p>
      )}
      <label className="block">
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          {t("questionLabel")}
        </span>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={300}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)]"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          {t("answerLabel")}
        </span>
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={5}
          maxLength={4000}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm leading-relaxed text-[var(--ink)]"
        />
      </label>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || !question.trim() || !answer.trim() || answer.includes("[FILL IN")}
          onClick={publish}
          className="rounded-full bg-[var(--stamp)] px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-60"
        >
          {busy ? t("publishing") : t("publishCta")}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setPhase("idle")}
          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--ink)]"
        >
          {t("discard")}
        </button>
      </div>
      {answer.includes("[FILL IN") ? (
        <p className="text-xs text-amber-700">{t("fillInWarning")}</p>
      ) : null}
    </div>
  );
}
