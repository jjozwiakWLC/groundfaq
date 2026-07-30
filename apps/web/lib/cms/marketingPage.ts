import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";

import type { Locale } from "@/i18n/routing";
import type { ChatLabels } from "@/components/cms/RenderBlocks";

import { getPageBySlug } from "./getPage";
import { getSiteSettings } from "./getSiteSettings";

export function pageMetadataFromPage(
  page: Awaited<ReturnType<typeof getPageBySlug>>
): Metadata {
  return {
    title: page?.seo?.metaTitle ?? page?.title ?? "GroundFAQ",
    description: page?.seo?.metaDescription ?? undefined,
  };
}

export async function loadMarketingPage(slug: string, locale: Locale) {
  const [page, settings, t] = await Promise.all([
    getPageBySlug(slug, locale),
    getSiteSettings(locale),
    getTranslations("Marketing.home"),
  ]);

  const chatLabels: ChatLabels = {
    placeholder: t("chatPlaceholder"),
    sendLabel: t("chatSend"),
    statusConfirmed: t("statusConfirmed"),
    statusPartial: t("statusPartial"),
    statusUnknown: t("statusUnknown"),
    tryAgain: t("chatError"),
    aiDisclosure: t("aiDisclosure"),
  };

  return { page, settings, chatLabels };
}
