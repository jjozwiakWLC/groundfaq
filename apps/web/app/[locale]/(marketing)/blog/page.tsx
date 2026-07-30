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
    <main className="mx-auto max-w-4xl px-5 py-16">
      <header>
        <h1 className="font-display text-3xl tracking-tight text-[var(--ink)] md:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-3 max-w-2xl text-[var(--muted)]">{t("subtitle")}</p>
      </header>

      <ul className="mt-12 divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {posts.map((post) => {
          const published = formatDate(post.publishedAt, locale);

          return (
            <li key={post.id} className="py-8">
              {published ? (
                <time className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                  {published}
                </time>
              ) : null}
              <h2 className="mt-2 font-display text-xl tracking-tight text-[var(--ink)]">
                <Link href={`/blog/${post.slug}` as "/"} className="hover:text-[var(--blue)]">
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
                className="mt-4 inline-block text-sm font-semibold text-[var(--blue)] hover:underline"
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
