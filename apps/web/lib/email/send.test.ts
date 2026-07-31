import { describe, expect, it, vi } from "vitest";
import { sendLeadNotification, sendPasswordResetEmail } from "./send";

describe("sendLeadNotification", () => {
  const base = {
    to: "owner@example.com",
    summary: "Lead from widget",
    email: "visitor@example.com",
    phone: null,
    note: "Need pricing",
    leadsUrl: "http://localhost:3332/en/dashboard/leads",
  };

  it("logs to console when RESEND_API_KEY is missing", async () => {
    const log = vi.fn();
    const result = await sendLeadNotification(base, {
      env: {},
      log,
      fetchFn: vi.fn(),
    });
    expect(result).toEqual({ channel: "console", ok: true });
    expect(log).toHaveBeenCalledOnce();
  });

  it("posts to Resend when API key is set", async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: true, text: async () => "" });
    const result = await sendLeadNotification(base, {
      env: { RESEND_API_KEY: "re_test", RESEND_FROM: "GroundFAQ <hi@test.dev>" },
      fetchFn,
      log: vi.fn(),
    });
    expect(result).toEqual({ channel: "resend", ok: true });
    expect(fetchFn).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({ method: "POST" })
    );
  });
});

describe("sendPasswordResetEmail", () => {
  it("logs reset link when no Resend key", async () => {
    const log = vi.fn();
    const result = await sendPasswordResetEmail(
      { to: "u@example.com", resetUrl: "http://localhost:3332/en/reset-password?token=abc" },
      { env: {}, log, fetchFn: vi.fn() }
    );
    expect(result.ok).toBe(true);
    expect(log).toHaveBeenCalled();
  });
});
