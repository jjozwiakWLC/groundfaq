"use client";

type Citation = { title: string; url?: string | null };

export function SourcesDisclosure({
  citations,
  label,
}: {
  citations: Citation[];
  label: string;
}) {
  if (!citations.length) return null;

  return (
    <details className="mt-2 border-t border-[var(--border)] pt-2">
      <summary className="cursor-pointer text-xs font-semibold text-[var(--muted)]">
        {label}
      </summary>
      <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs">
        {citations.map((c, i) => (
          <li key={`${c.url ?? c.title}-${i}`}>
            {c.url ? (
              <a
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--stamp)] underline-offset-2 hover:underline"
              >
                {c.title}
              </a>
            ) : (
              <span>{c.title}</span>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
