"use client";

import { FormEvent, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SourcesDisclosure } from "@/components/chat/SourcesDisclosure";
import { cn } from "@/lib/utils";

type Citation = { title: string; url?: string | null };
type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  status?: "confirmed" | "partial" | "unknown" | null;
  citations?: Citation[];
  suggestedQuestions?: string[];
};

const STATUS_CLASS: Record<"confirmed" | "partial" | "unknown", string> = {
  confirmed: "text-[var(--blue)]",
  partial: "text-[var(--partial)]",
  unknown: "text-[var(--unknown)]",
};

export function OnboardingChatPreview({
  widgetKey,
  agentId,
  brandName,
}: {
  widgetKey: string;
  agentId: string;
  brandName: string;
}) {
  const t = useTranslations("Onboarding.tryChat");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: t("welcome", { brand: brandName }),
      status: null,
    },
  ]);
  const [idleChips, setIdleChips] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`/api/agents/${agentId}/starter-questions`);
        if (!res.ok) return;
        const data = (await res.json()) as { questions?: string[] };
        const qs = (data.questions ?? []).map((q) => q.trim()).filter(Boolean).slice(0, 5);
        if (!cancelled && qs.length > 0) setIdleChips(qs);
      } catch {
        // chips optional
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [agentId]);

  async function sendMessage(text: string) {
    if (!text || loading) return;
    setInput("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const body: Record<string, string> = { widgetKey, message: text };
      if (conversationId) body.conversationId = conversationId;

      const res = await fetch("/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as {
        conversationId?: string;
        answer?: string;
        status?: ChatMessage["status"];
        citations?: Citation[];
        suggestedQuestions?: string[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error ?? "chat_failed");
      }

      if (data.conversationId) setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer ?? "",
          status: data.status ?? null,
          citations: data.citations,
          suggestedQuestions: data.suggestedQuestions,
        },
      ]);
    } catch {
      setError(t("error"));
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await sendMessage(input.trim());
  }

  function statusLabel(status?: ChatMessage["status"]) {
    if (status === "confirmed") return t("statusConfirmed");
    if (status === "partial") return t("statusPartial");
    if (status === "unknown") return t("statusUnknown");
    return null;
  }

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const replyChips =
    !loading && lastAssistant?.suggestedQuestions?.length
      ? lastAssistant.suggestedQuestions
      : [];
  const userSpoke = messages.some((m) => m.role === "user");
  const chips = replyChips.length > 0 ? replyChips : !userSpoke ? idleChips : [];

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <header className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
        <span className="font-display text-sm font-semibold tracking-tight text-[var(--ink)]">
          {brandName}
        </span>
        <span className="rounded-full bg-[var(--blue)]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--blue)]">
          {t("liveBadge")}
        </span>
      </header>

      <div
        className="flex max-h-72 flex-col gap-3 overflow-y-auto bg-[var(--bg)] px-4 py-4"
        aria-live="polite"
      >
        {messages.map((m, i) => (
          <div
            key={`${m.role}-${i}`}
            className={cn(
              "max-w-[92%] rounded-xl px-3 py-2 text-sm leading-relaxed",
              m.role === "user"
                ? "ml-auto bg-[var(--blue)] text-[var(--blue-ink)]"
                : "mr-auto border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
            )}
          >
            {m.role === "assistant" && m.status ? (
              <span
                className={cn(
                  "mb-1 block text-[10px] font-semibold uppercase tracking-wide",
                  STATUS_CLASS[m.status]
                )}
              >
                {statusLabel(m.status)}
              </span>
            ) : null}
            <p className="whitespace-pre-wrap">{m.content}</p>
            {m.role === "assistant" && m.citations && m.citations.length > 0 ? (
              <SourcesDisclosure
                citations={m.citations}
                label={`${t("sources")} (${m.citations.length})`}
              />
            ) : null}
          </div>
        ))}
        {loading ? (
          <div className="mr-auto max-w-[92%] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--muted)]">
            …
          </div>
        ) : null}
      </div>

      {chips.length > 0 ? (
        <div className="flex flex-wrap gap-2 border-t border-[var(--border)] bg-[var(--bg)] px-4 py-2">
          {chips.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => void sendMessage(q)}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-left text-xs text-[var(--ink)] transition hover:border-[var(--blue)] hover:text-[var(--blue)] disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      ) : null}

      {error ? (
        <p className="px-4 pb-2 text-xs text-[var(--unknown)]" role="alert">
          {error}
        </p>
      ) : null}

      <form
        className="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3"
        onSubmit={onSubmit}
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("placeholder")}
          disabled={loading}
          aria-label={t("placeholder")}
          className="flex-1"
        />
        <Button type="submit" disabled={loading || !input.trim()} size="sm">
          {t("send")}
        </Button>
      </form>
      <p className="border-t border-[var(--border)] px-4 py-2 text-[11px] text-[var(--muted)]">
        {t("hint")}
      </p>
    </div>
  );
}
