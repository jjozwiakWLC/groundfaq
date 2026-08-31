"use client";

import { useRouter } from "@/i18n/routing";
import { ChangeEvent, useState } from "react";

type Props = {
  agentId: string;
  label: string;
  hint: string;
  errorLabel: string;
};

export function UploadFileForm({ agentId, label, hint, errorLabel }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setPending(true);
    setError(null);

    const formData = new FormData();
    formData.set("file", file);

    try {
      const response = await fetch(`/api/agents/${agentId}/sources/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        setError(errorLabel);
      } else {
        router.refresh();
      }
    } catch {
      setError(errorLabel);
    } finally {
      setPending(false);
      event.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[var(--ink)]">{label}</label>
      <input
        type="file"
        accept=".pdf,.docx,.txt"
        disabled={pending}
        onChange={onChange}
        className="block w-full text-sm text-[var(--muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--paper-deep)] file:px-3 file:py-2 file:text-sm file:font-medium file:text-[var(--ink)] hover:file:bg-slate-200 disabled:opacity-50"
      />
      <p className="text-xs text-[var(--muted)]">{hint}</p>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
