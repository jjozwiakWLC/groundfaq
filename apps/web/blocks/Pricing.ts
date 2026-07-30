import type { Block } from "payload";

import { ctaFields } from "../fields/ctaFields";

export const PricingBlock: Block = {
  slug: "pricing",
  labels: {
    singular: "Pricing",
    plural: "Pricing",
  },
  fields: [
    {
      name: "heading",
      type: "text",
      localized: true,
    },
    {
      name: "plans",
      type: "array",
      minRows: 1,
      fields: [
        {
          name: "name",
          type: "text",
          required: true,
          localized: true,
        },
        {
          name: "price",
          type: "text",
          required: true,
          admin: {
            description: "Display price (e.g. $49 or Free).",
          },
        },
        {
          name: "period",
          type: "text",
          admin: {
            description: "Billing period label (e.g. /month).",
          },
        },
        {
          name: "description",
          type: "textarea",
          localized: true,
        },
        {
          name: "features",
          type: "array",
          fields: [
            {
              name: "feature",
              type: "text",
              required: true,
              localized: true,
            },
          ],
        },
        {
          name: "cta",
          type: "group",
          fields: ctaFields,
        },
        {
          name: "highlighted",
          type: "checkbox",
          defaultValue: false,
          label: "Highlight plan",
        },
      ],
    },
  ],
};
