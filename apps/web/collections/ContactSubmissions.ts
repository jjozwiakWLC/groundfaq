import type { CollectionConfig } from "payload";

export const ContactSubmissions: CollectionConfig = {
  slug: "contact-submissions",
  timestamps: false,
  admin: {
    useAsTitle: "email",
    defaultColumns: ["name", "email", "locale", "createdAt"],
    description: "Contact form submissions from the marketing site.",
  },
  access: {
    create: () => false,
    update: () => false,
    delete: ({ req }) => Boolean(req.user),
    read: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "email",
      type: "email",
      required: true,
    },
    {
      name: "message",
      type: "textarea",
      required: true,
    },
    {
      name: "locale",
      type: "select",
      required: true,
      options: [
        { label: "English", value: "en" },
        { label: "Polski", value: "pl" },
      ],
    },
    {
      name: "createdAt",
      type: "date",
      required: true,
      admin: {
        readOnly: true,
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
  ],
};
