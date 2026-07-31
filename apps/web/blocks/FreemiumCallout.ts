import type { Block } from "payload";

export const FreemiumCalloutBlock: Block = {
  slug: "freemiumCallout",
  labels: { singular: "Freemium callout", plural: "Freemium callouts" },
  fields: [
    { name: "heading", type: "text", localized: true, required: true },
    { name: "body", type: "textarea", localized: true, required: true },
    {
      name: "primaryCta",
      type: "group",
      fields: [
        { name: "label", type: "text", localized: true },
        { name: "href", type: "text" },
      ],
    },
  ],
};
