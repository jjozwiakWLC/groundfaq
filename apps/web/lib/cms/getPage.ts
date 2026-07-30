export function normalizePageSlug(slug: string): string {
  const s = slug.replace(/^\/+/, "").trim();
  if (!s || s === "home") return "home";
  return s;
}

export async function getPageBySlug(slug: string, locale: "en" | "pl") {
  const { getCms } = await import("./getPayload");
  const payload = await getCms();
  const normalized = normalizePageSlug(slug);
  const result = await payload.find({
    collection: "pages",
    locale,
    where: { slug: { equals: normalized } },
    limit: 1,
  });
  return result.docs[0] ?? null;
}
