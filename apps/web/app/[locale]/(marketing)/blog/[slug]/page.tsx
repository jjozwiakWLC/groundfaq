import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { convertLexicalToHTML } from "@payloadcms/richtext-lexical/html";
import type { SerializedEditorState } from "lexical";

import { Prose } from "@/components/site/Prose";
import { Link } from "@/i18n/routing";
import { enhanceArticleHtml, readingTimeMinutes } from "@/lib/cms/blog-html";
import { getPostBySlug, getPublishedPosts } from "@/lib/cms/getPosts";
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
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      type: "article",
      publishedTime: post.publishedAt ?? undefined,
    },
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

function lexicalToHtml(content: unknown): string {
  if (!content || typeof content !== "object") return "";
  return convertLexicalToHTML({
    data: content as SerializedEditorState,
    disableContainer: true,
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params;
  const [post, t, allPosts] = await Promise.all([
    getPostBySlug(slug, locale as Locale),
    getTranslations("Blog"),
    getPublishedPosts(locale as Locale),
  ]);

  if (!post) {
    notFound();
  }

  const published = formatDate(post.publishedAt, locale);
  const rawHtml = lexicalToHtml(post.content);
  const { html, toc } = enhanceArticleHtml(rawHtml);
  const minutes = readingTimeMinutes(rawHtml);
  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  const siteUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "https://groundfaq.app";
  const articleUrl = `${siteUrl}/${locale}/blog/${post.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt ?? undefined,
    datePublished: post.publishedAt ?? undefined,
    dateModified: post.updatedAt ?? post.publishedAt ?? undefined,
    author: {
      "@type": "Organization",
      name: "GroundFAQ",
    },
    publisher: {
      "@type": "Organization",
      name: "GroundFAQ",
    },
    mainEntityOfPage: articleUrl,
    inLanguage: locale,
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="border-b border-[var(--border)] bg-[var(--bg)]">
        <header className="mx-auto max-w-3xl px-5 py-16">
          <Link
            href="/blog"
            className="text-sm font-semibold text-[var(--blue)] hover:underline"
          >
            ← {t("backToIndex")}
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
            {published ? (
              <time dateTime={post.publishedAt ?? undefined}>
                {t("publishedOn", { date: published })}
              </time>
            ) : null}
            <span aria-hidden="true">·</span>
            <span>{t("readingTime", { minutes })}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl tracking-tight text-[var(--ink)] md:text-4xl">
            {post.title}
          </h1>
          {post.excerpt ? (
            <p className="mt-4 text-lg text-[var(--muted)]">{post.excerpt}</p>
          ) : null}
        </header>
      </article>

      {toc.length > 1 ? (
        <nav
          aria-label={t("toc")}
          className="mx-auto max-w-3xl border-b border-[var(--border)] px-5 py-6"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            {t("toc")}
          </p>
          <ol className="mt-3 space-y-2 text-sm">
            {toc.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="font-medium text-[var(--blue)] hover:underline"
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      {html.trim() ? <Prose html={html} /> : null}

      {related.length > 0 ? (
        <section className="border-t border-[var(--border)] bg-[var(--surface)]">
          <div className="mx-auto max-w-3xl px-5 py-12">
            <h2 className="font-display text-xl tracking-tight text-[var(--ink)]">
              {t("related")}
            </h2>
            <ul className="mt-6 space-y-4">
              {related.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/blog/${item.slug}` as "/"}
                    className="font-semibold text-[var(--blue)] hover:underline"
                  >
                    {item.title}
                  </Link>
                  {item.excerpt ? (
                    <p className="mt-1 text-sm text-[var(--muted)]">{item.excerpt}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </main>
  );
}
