import type { Block } from "payload";

import { ctaFields } from "../fields/ctaFields";

export const CtaBandBlock: Block = {
  slug: "ctaBand",
  labels: {
    singular: "CTA band",
    plural: "CTA bands",
  },
  fields: [
    {
      name: "heading",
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
  ],
};
