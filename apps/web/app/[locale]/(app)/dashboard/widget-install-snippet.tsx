"use client";

import { useCallback, useState } from "react";

type Props = {
  appUrl: string;
  widgetKey: string;
  copyLabel: string;
  copiedLabel: string;
};

export function WidgetInstallSnippet({ appUrl, widgetKey, copyLabel, copiedLabel }: Props) {
  const [copied, setCopied] = useState(false);

  const snippet = `<script
  src="${appUrl}/widget.js"
  data-widget-key="${widgetKey}"
  data-api-base="${appUrl}"
  async></script>`;

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [snippet]);

  return (
    <div className="space-y-3">
      <pre className="overflow-x-auto rounded-lg border border-[var(--rule)] bg-[var(--ink)] p-4 text-xs leading-relaxed text-[var(--paper)]">
        <code>{snippet}</code>
      </pre>
      <button
        type="button"
        onClick={onCopy}
        className="rounded-lg bg-[var(--ink)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--stamp)]"
      >
        {copied ? copiedLabel : copyLabel}
      </button>
    </div>
  );
}
