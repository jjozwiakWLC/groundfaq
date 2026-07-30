import type { Block } from "payload";

import { ctaFields } from "../fields/ctaFields";

export const HeroBlock: Block = {
  slug: "hero",
  labels: {
    singular: "Hero",
    plural: "Heroes",
  },
  fields: [
    {
      name: "headline",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "subcopy",
      type: "textarea",
      localized: true,
    },
    {
      name: "primaryCta",
      type: "group",
      fields: ctaFields,
    },
    {
      name: "secondaryCta",
      type: "group",
      fields: ctaFields,
    },
    {
      name: "showLiveChat",
      type: "checkbox",
      defaultValue: false,
      label: "Show live chat demo",
    },
  ],
};
