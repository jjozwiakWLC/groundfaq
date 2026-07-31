import { describe, expect, it, vi } from "vitest";
import {
  buildWeeklyGapsDigestHtml,
  sendGapNotification,
  sendTeamInviteEmail,
  sendWeeklyGapsDigest,
} from "./send";

describe("sendGapNotification", () => {
  it("logs to console when Resend is not configured", async () => {
    const log = vi.fn();
    const result = await sendGapNotification(
      {
        to: "owner@example.com",
        question: "Do you ship to Mars?",
        gapsUrl: "http://localhost:3332/en/dashboard/gaps",
      },
      { env: {}, log }
    );
    expect(result.channel).toBe("console");
    expect(result.ok).toBe(true);
    expect(log).toHaveBeenCalled();
  });
});

describe("sendTeamInviteEmail", () => {
  it("includes invite URL in console fallback", async () => {
    const log = vi.fn();
    await sendTeamInviteEmail(
      {
        to: "new@example.com",
        inviteUrl: "http://localhost:3332/en/invite/abc",
        tenantName: "Acme",
      },
      { env: {}, log }
    );
    expect(log.mock.calls[0]?.[1]).toMatchObject({
      to: "new@example.com",
      subject: expect.stringContaining("Acme"),
    });
  });
});

describe("sendWeeklyGapsDigest", () => {
  it("builds sales-style HTML with gap samples and CTA", () => {
    const html = buildWeeklyGapsDigestHtml({
      companyName: "Acme",
      gapsUrl: "http://localhost:3332/en/dashboard/gaps",
      items: [
        {
          intentKey: "shipping mars",
          count: 4,
          sampleQuestions: ["Do you ship to Mars?", "Mars delivery?"],
        },
      ],
    });
    expect(html).toContain("Do you ship to Mars?");
    expect(html).toContain("asked 4×");
    expect(html).toContain("Review gaps in dashboard");
    expect(html).toContain("http://localhost:3332/en/dashboard/gaps");
  });

  it("uses opportunity-focused subject when gaps exist", async () => {
    const log = vi.fn();
    await sendWeeklyGapsDigest(
      {
        to: "owner@example.com",
        companyName: "Acme",
        gapsUrl: "http://localhost:3332/en/dashboard/gaps",
        items: [
          {
            intentKey: "pricing",
            count: 2,
            sampleQuestions: ["How much for a new site?"],
          },
        ],
      },
      { env: {}, log }
    );
    expect(log.mock.calls[0]?.[1]).toMatchObject({
      subject: expect.stringContaining("your FAQ still misses"),
    });
  });
});
