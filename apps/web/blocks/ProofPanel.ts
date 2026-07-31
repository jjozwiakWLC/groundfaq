import type { Block } from "payload";

export const ProofPanelBlock: Block = {
  slug: "proofPanel",
  labels: { singular: "Proof panel", plural: "Proof panels" },
  fields: [
    {
      name: "heading",
      type: "text",
      localized: true,
    },
    {
      name: "subcopy",
      type: "textarea",
      localized: true,
    },
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 3,
      fields: [
        {
          name: "status",
          type: "select",
          required: true,
          options: [
            { label: "Confirmed", value: "confirmed" },
            { label: "Partial", value: "partial" },
            { label: "Unknown", value: "unknown" },
          ],
        },
        { name: "label", type: "text", localized: true, required: true },
        { name: "title", type: "text", localized: true, required: true },
        { name: "body", type: "textarea", localized: true, required: true },
      ],
    },
  ],
};
