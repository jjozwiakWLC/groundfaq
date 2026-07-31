import { describe, expect, it, vi } from "vitest";
import { notifySlackGap } from "./slack-gaps";

describe("notifySlackGap", () => {
  it("skips when webhook env is empty", async () => {
    const result = await notifySlackGap(
      { question: "Mars?", gapsUrl: "http://x/gaps" },
      { env: {} }
    );
    expect(result).toEqual({ ok: true, skipped: true });
  });

  it("posts JSON payload to webhook", async () => {
    const fetchFn = vi.fn(async () => new Response("ok", { status: 200 }));
    const result = await notifySlackGap(
      { question: "Mars?", gapsUrl: "http://x/gaps", tenantName: "Acme" },
      { env: { SLACK_GAPS_WEBHOOK_URL: "https://hooks.slack.com/test" }, fetchFn }
    );
    expect(result.ok).toBe(true);
    expect(fetchFn).toHaveBeenCalledOnce();
    const body = JSON.parse(String(fetchFn.mock.calls[0]?.[1]?.body));
    expect(body.text).toContain("Mars?");
    expect(body.text).toContain("Acme");
  });
});
