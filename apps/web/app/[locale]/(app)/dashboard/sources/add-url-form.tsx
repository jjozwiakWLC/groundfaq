"use client";

import { useRouter } from "@/i18n/routing";
import { FormEvent, useState } from "react";

type Props = {
  agentId: string;
  placeholder: string;
  submitLabel: string;
  errorLabel: string;
};

export function AddUrlForm({ agentId, placeholder, submitLabel, errorLabel }: Props) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      const response = await fetch(`/api/agents/${agentId}/sources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        setError(errorLabel);
        return;
      }

      setUrl("");
      router.refresh();
    } catch {
      setError(errorLabel);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <div className="flex gap-2">
        <input
          type="url"
          required
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-lg border border-[var(--rule)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-[var(--ink)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--stamp)] disabled:opacity-50"
        >
          {submitLabel}
        </button>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </form>
  );
}
