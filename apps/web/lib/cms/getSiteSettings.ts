import { getCms } from "./getPayload";

export async function getSiteSettings(locale: "en" = "en") {
  const payload = await getCms();
  return payload.findGlobal({
    slug: "siteSettings",
    locale,
  });
}
