export function Prose({ html, className }: { html: string; className?: string }) {
  return (
    <div
      className={
        className ??
        "prose mx-auto max-w-3xl px-5 py-12 text-[var(--ink)] prose-headings:font-display prose-headings:font-medium prose-headings:tracking-tight prose-a:text-[var(--stamp)] prose-a:underline-offset-2 hover:prose-a:underline prose-p:leading-relaxed prose-p:text-[var(--muted)] prose-li:text-[var(--muted)] prose-strong:text-[var(--ink)]"
      }
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
