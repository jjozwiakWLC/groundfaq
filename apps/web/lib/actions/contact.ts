"use server";

import { z } from "zod";

import { locales } from "@/i18n/routing";

const contactSchema = z.object({
  name: z.string().trim().min(2, "invalid"),
  email: z.string().trim().toLowerCase().email("invalid"),
  message: z.string().trim().min(10, "invalid"),
  locale: z.enum(locales),
});

export type ContactState =
  | { error: "invalid" | "generic" }
  | { success: true }
  | undefined;

export async function contactAction(
  _prevState: ContactState,
  formData: FormData
): Promise<ContactState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
    locale: formData.get("locale"),
  });

  if (!parsed.success) {
    return { error: "invalid" };
  }

  const { name, email, message, locale } = parsed.data;

  try {
    const { getCms } = await import("@/lib/cms/getPayload");
    const payload = await getCms();

    await payload.create({
      collection: "contact-submissions",
      overrideAccess: true,
      data: {
        name,
        email,
        message,
        locale,
        createdAt: new Date().toISOString(),
      },
    });

    return { success: true };
  } catch {
    return { error: "generic" };
  }
}
