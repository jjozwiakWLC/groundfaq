"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Citation = { title: string; url: string };
type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  status?: "confirmed" | "partial" | "unknown";
  citations?: Citation[];
};

const DEMO_KEY = "wk_demo_groundfaq";

const STARTER: ChatMessage[] = [
  { role: "user", content: "How long does shipping take?" },
  {
    role: "assistant",
    content:
      "Standard shipping usually takes 3–5 business days. Express options are available at checkout.",
    status: "confirmed",
    citations: [{ title: "Shipping & delivery FAQ", url: "https://example.com/faq/shipping" }],
  },
];

const STATUS_CLASS: Record<NonNullable<ChatMessage["status"]>, string> = {
  confirmed: "text-[var(--blue)]",
  partial: "text-[var(--partial)]",
  unknown: "text-[var(--unknown)]",
};

export function HeroChatPreview({
  placeholder,
  sendLabel,
  statusConfirmed,
  statusPartial,
  statusUnknown,
  tryAgain,
}: {
  placeholder: string;
  sendLabel: string;
  statusConfirmed: string;
  statusPartial: string;
  statusUnknown: string;
  tryAgain: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(STARTER);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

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
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error ?? "Request failed");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer ?? "",
          status: data.status,
          citations: data.citations,
        },
      ]);
    } catch {
      setError(tryAgain);
    } finally {
      setLoading(false);
    }
  }

  function statusLabel(status?: ChatMessage["status"]) {
    if (status === "confirmed") return statusConfirmed;
    if (status === "partial") return statusPartial;
    if (status === "unknown") return statusUnknown;
    return null;
  }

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
            <p>{m.content}</p>
            {m.citations && m.citations.length > 0 ? (
              <ul className="mt-2 space-y-1 border-t border-[var(--border)] pt-2 text-xs">
                {m.citations.map((c) => (
                  <li key={c.url}>
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--blue)] underline-offset-2 hover:underline"
                    >
                      {c.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
        {loading ? (
          <div className="mr-auto max-w-[92%] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--muted)]">
            …
          </div>
        ) : null}
      </div>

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
          disabled={loading}
          aria-label={placeholder}
          className="flex-1 border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--muted)] focus-visible:ring-[var(--blue)]"
        />
        <Button type="submit" disabled={loading || !input.trim()} size="sm">
          {sendLabel}
        </Button>
      </form>
    </div>
  );
}
