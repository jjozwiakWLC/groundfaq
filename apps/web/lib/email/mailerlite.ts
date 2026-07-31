export type MailerLiteDeps = {
  fetchFn?: typeof fetch;
  env?: NodeJS.ProcessEnv;
  log?: (message: string, data?: unknown) => void;
};

export type MailerLiteResult = { ok: boolean; skipped?: boolean; channel: "mailerlite" | "console" };

/** Upsert subscriber into MailerLite (+ optional group). Never throws. */
export async function subscribeMailerLite(
  params: { email: string; companyName?: string },
  deps: MailerLiteDeps = {}
): Promise<MailerLiteResult> {
  const env = deps.env ?? process.env;
  const fetchFn = deps.fetchFn ?? fetch;
  const log = deps.log ?? console.info;
  const apiKey = env.MAILERLITE_API_KEY?.trim();
  const groupId = env.MAILERLITE_GROUP_ID?.trim();

  if (!apiKey) {
    log("[mailerlite:console]", { email: params.email, companyName: params.companyName });
    return { ok: true, skipped: true, channel: "console" };
  }

  const body: Record<string, unknown> = {
    email: params.email,
    fields: {
      company: params.companyName ?? "",
      name: params.companyName ?? "",
    },
    status: "active",
  };
  if (groupId) {
    body.groups = [groupId];
  }

  try {
    const res = await fetchFn("https://connect.mailerlite.com/api/subscribers", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      log("[mailerlite] failed", { status: res.status, body: text });
      return { ok: false, channel: "mailerlite" };
    }
    return { ok: true, channel: "mailerlite" };
  } catch (error) {
    log("[mailerlite] error", error);
    return { ok: false, channel: "mailerlite" };
  }
}
