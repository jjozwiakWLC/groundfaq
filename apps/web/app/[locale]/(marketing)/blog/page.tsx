import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/routing";
import { getPublishedPosts } from "@/lib/cms/getPosts";
import type { Locale } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Blog" });

  return {
    title: `${t("title")} — GroundFAQ`,
    description: t("subtitle"),
  };
}

function formatDate(date: string | null | undefined, locale: string) {
  if (!date) return null;

  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export default async function BlogIndexPage({ params }: Props) {
  const { locale } = await params;
  const [posts, t] = await Promise.all([
    getPublishedPosts(locale as Locale),
    getTranslations("Blog"),
  ]);

  return (
    <main className="frame py-16">
      <header>
        <p className="kicker">Field notes</p>
        <h1 className="display mt-3 text-4xl md:text-5xl">{t("title")}</h1>
        <p className="mt-3 max-w-2xl text-[var(--muted)]">{t("subtitle")}</p>
      </header>

      <ul className="mt-12 divide-y divide-[var(--rule)] border-y border-[var(--ink)]">
        {posts.map((post) => {
          const published = formatDate(post.publishedAt, locale);

          return (
            <li key={post.id} className="py-8">
              {published ? (
                <time className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                  {published}
                </time>
              ) : null}
              <h2 className="mt-2 font-display text-2xl tracking-tight text-[var(--ink)]">
                <Link href={`/blog/${post.slug}` as "/"} className="hover:text-[var(--stamp)]">
                  {post.title}
                </Link>
              </h2>
              {post.excerpt ? (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                  {post.excerpt}
                </p>
              ) : null}
              <Link
                href={`/blog/${post.slug}` as "/"}
                className="mt-4 inline-block font-mono text-[12px] uppercase tracking-[0.1em] text-[var(--stamp)] hover:underline"
              >
                {t("readMore")} →
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
