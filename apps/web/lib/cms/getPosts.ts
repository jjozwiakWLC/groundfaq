import { getCms } from "./getPayload";

export async function getPublishedPosts(locale: "en" | "pl") {
  const payload = await getCms();
  const result = await payload.find({
    collection: "posts",
    locale,
    where: { _status: { equals: "published" } },
    sort: "-publishedAt",
  });
  return result.docs;
}

export async function getPostBySlug(slug: string, locale: "en" | "pl") {
  const payload = await getCms();
  const result = await payload.find({
    collection: "posts",
    locale,
    where: {
      and: [
        { slug: { equals: slug } },
        { _status: { equals: "published" } },
      ],
    },
    limit: 1,
  });
  return result.docs[0] ?? null;
}
