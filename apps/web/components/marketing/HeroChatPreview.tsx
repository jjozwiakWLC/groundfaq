"use client";

import { FormEvent, useEffect, useState } from "react";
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

const DEMO_KEY = "wk_demo_groundfaq";

const STARTER_MESSAGES: ChatMessage[] = [
  { role: "user", content: "How long does parts shipping take?" },
  {
    role: "assistant",
    content:
      "Acme ships replacement parts within two business days across Poland. Express courier is available for an extra fee. [1]",
    status: "confirmed",
    citations: [
      { title: "Shipping & delivery", url: "https://demo.groundfaq.app/faq/shipping" },
    ],
  },
];

const DEFAULT_CHIPS = [
  "How long does shipping take?",
  "What is your return / warranty policy?",
  "What are your support hours?",
];

const STATUS_CLASS: Record<"confirmed" | "partial" | "unknown", string> = {
  confirmed: "text-[var(--blue)]",
  partial: "text-[var(--partial)]",
  unknown: "text-[var(--unknown)]",
};

export function HeroChatPreview({
  locale: _locale = "en",
  placeholder,
  sendLabel,
  statusConfirmed,
  statusPartial,
  statusUnknown,
  sourcesLabel,
  tryAgain,
  usageLimitExceeded,
}: {
  locale?: "en";
  placeholder: string;
  sendLabel: string;
  statusConfirmed: string;
  statusPartial: string;
  statusUnknown: string;
  sourcesLabel: string;
  tryAgain: string;
  usageLimitExceeded: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => STARTER_MESSAGES);
  const [idleChips, setIdleChips] = useState<string[]>(() => [...DEFAULT_CHIPS]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitHit, setLimitHit] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(
          `/api/v1/widget-config?widgetKey=${encodeURIComponent(DEMO_KEY)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { suggestedQuestions?: string[] };
        const qs = (data.suggestedQuestions ?? []).map((q) => q.trim()).filter(Boolean).slice(0, 5);
        if (!cancelled && qs.length > 0) setIdleChips(qs);
      } catch {
        // keep defaults
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function sendMessage(text: string) {
    if (!text || loading || limitHit) return;

    setInput("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const res = await fetch("/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ widgetKey: DEMO_KEY, message: text }),
      });
      const data = (await res.json()) as {
        answer?: string;
        status?: ChatMessage["status"];
        citations?: Citation[];
        suggestedQuestions?: string[];
        error?: string;
      };

      if (!res.ok) {
        if (data.error === "usage_limit_exceeded") {
          setLimitHit(true);
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: usageLimitExceeded,
              status: "unknown",
            },
          ]);
          return;
        }
        throw new Error(data.error ?? "Request failed");
      }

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
      setError(tryAgain);
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    await sendMessage(input.trim());
  }

  function statusLabel(status?: ChatMessage["status"]) {
    if (status === "confirmed") return statusConfirmed;
    if (status === "partial") return statusPartial;
    if (status === "unknown") return statusUnknown;
    return null;
  }

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const replyChips =
    !loading && !limitHit && lastAssistant?.suggestedQuestions?.length
      ? lastAssistant.suggestedQuestions
      : [];
  const chips =
    replyChips.length > 0
      ? replyChips
      : !loading && !limitHit && messages.length <= STARTER_MESSAGES.length
        ? idleChips
        : [];

  return (
    <div className="flex w-full flex-col overflow-hidden text-[var(--ink)]">
      <header className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
        <span className="font-display text-sm font-semibold tracking-tight">GroundFAQ</span>
        <span className="rounded-full bg-[var(--blue)]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--blue)]">
          Live demo
        </span>
      </header>

      <div className="flex max-h-72 flex-col gap-3 overflow-y-auto bg-[var(--bg)] px-4 py-4" aria-live="polite">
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
                label={`${sourcesLabel} (${m.citations.length})`}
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
              disabled={loading || limitHit}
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
          placeholder={placeholder}
          disabled={loading || limitHit}
          aria-label={placeholder}
          className="flex-1"
        />
        <Button type="submit" disabled={loading || limitHit || !input.trim()} size="sm">
          {sendLabel}
        </Button>
      </form>
    </div>
  );
}
