export type SlackGapsDeps = {
  fetchFn?: typeof fetch;
  env?: NodeJS.ProcessEnv;
  log?: (message: string, data?: unknown) => void;
};

/** Fire-and-forget Slack incoming webhook for a new knowledge gap. Never throws. */
export async function notifySlackGap(
  payload: { question: string; gapsUrl: string; tenantName?: string },
  deps: SlackGapsDeps = {}
): Promise<{ ok: boolean; skipped?: boolean }> {
  const env = deps.env ?? process.env;
  const fetchFn = deps.fetchFn ?? fetch;
  const log = deps.log ?? console.info;
  const webhook = env.SLACK_GAPS_WEBHOOK_URL?.trim();
  if (!webhook) return { ok: true, skipped: true };

  const text = [
    ":mag: *New GroundFAQ knowledge gap*",
    payload.tenantName ? `Tenant: ${payload.tenantName}` : null,
    `Question: ${payload.question}`,
    `<${payload.gapsUrl}|Open gaps dashboard>`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await fetchFn(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      log("[slack:gaps] failed", { status: res.status });
      return { ok: false };
    }
    return { ok: true };
  } catch (error) {
    log("[slack:gaps] error", error);
    return { ok: false };
  }
}
