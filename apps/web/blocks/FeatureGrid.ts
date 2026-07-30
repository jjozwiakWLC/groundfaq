import type { Block } from "payload";

export const FeatureGridBlock: Block = {
  slug: "featureGrid",
  labels: {
    singular: "Feature grid",
    plural: "Feature grids",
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
      minRows: 1,
      fields: [
        {
          name: "title",
          type: "text",
          required: true,
          localized: true,
        },
        {
          name: "body",
          type: "textarea",
          localized: true,
        },
        {
          name: "iconKey",
          type: "text",
          admin: {
            description: "Icon identifier for the front-end (e.g. citations, sources).",
          },
        },
      ],
    },
  ],
};
