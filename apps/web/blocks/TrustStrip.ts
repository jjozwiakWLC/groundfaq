import type { Block } from "payload";

export const TrustStripBlock: Block = {
  slug: "trustStrip",
  labels: {
    singular: "Trust strip",
    plural: "Trust strips",
  },
  fields: [
    {
      name: "heading",
      type: "text",
      localized: true,
    },
    {
      name: "items",
      type: "array",
      fields: [
        {
          name: "label",
          type: "text",
          required: true,
          localized: true,
        },
        {
          name: "logo",
          type: "upload",
          relationTo: "media",
        },
      ],
    },
  ],
};
