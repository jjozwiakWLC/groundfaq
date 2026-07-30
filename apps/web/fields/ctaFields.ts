import type { Field } from "payload";

export const ctaFields: Field[] = [
  { name: "label", type: "text", required: true, localized: true },
  { name: "href", type: "text", required: true },
];
