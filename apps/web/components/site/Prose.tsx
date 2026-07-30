export function Prose({ html, className }: { html: string; className?: string }) {
  return (
    <div
      className={
        className ??
        "prose prose-neutral mx-auto max-w-3xl px-5 py-12 text-[var(--ink)] [&_a]:text-[var(--blue)] [&_a]:underline-offset-2 hover:[&_a]:underline [&_h2]:font-display [&_h2]:text-2xl [&_h2]:tracking-tight [&_h3]:font-display [&_h3]:text-xl [&_li]:text-[var(--muted)] [&_p]:leading-relaxed [&_p]:text-[var(--muted)]"
      }
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
