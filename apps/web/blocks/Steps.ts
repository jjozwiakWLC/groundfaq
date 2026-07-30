import type { Block } from "payload";

export const StepsBlock: Block = {
  slug: "steps",
  labels: {
    singular: "Steps",
    plural: "Steps",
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
      ],
    },
  ],
};
