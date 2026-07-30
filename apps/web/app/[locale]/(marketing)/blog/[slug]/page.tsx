import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { RichTextContent } from "@/components/cms/RichTextContent";
import { Link } from "@/i18n/routing";
import { getPostBySlug } from "@/lib/cms/getPosts";
import type { Locale } from "@/i18n/routing";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPostBySlug(slug, locale as Locale);

  if (!post) {
    return { title: "GroundFAQ" };
  }

  return {
    title: `${post.title} — GroundFAQ`,
    description: post.excerpt ?? undefined,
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

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params;
  const [post, t] = await Promise.all([
    getPostBySlug(slug, locale as Locale),
    getTranslations("Blog"),
  ]);

  if (!post) {
    notFound();
  }

  const published = formatDate(post.publishedAt, locale);

  return (
    <main>
      <article className="border-b border-[var(--border)] bg-[var(--bg)]">
        <header className="mx-auto max-w-3xl px-5 py-16">
          <Link
            href="/blog"
            className="text-sm font-semibold text-[var(--blue)] hover:underline"
          >
            ← {t("backToIndex")}
          </Link>
          {published ? (
            <time className="mt-6 block text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
              {t("publishedOn", { date: published })}
            </time>
          ) : null}
          <h1 className="mt-3 font-display text-3xl tracking-tight text-[var(--ink)] md:text-4xl">
            {post.title}
          </h1>
          {post.excerpt ? (
            <p className="mt-4 text-lg text-[var(--muted)]">{post.excerpt}</p>
          ) : null}
        </header>
      </article>
      {post.content ? <RichTextContent content={post.content} /> : null}
    </main>
  );
}
