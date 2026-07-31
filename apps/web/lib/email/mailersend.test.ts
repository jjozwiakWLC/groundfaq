import { describe, expect, it, vi } from "vitest";
import { sendEmail, sendWelcomeRegisterEmail } from "./send";
import { subscribeMailerLite } from "./mailerlite";

describe("sendEmail MailerSend", () => {
  it("uses MailerSend when MAILERSEND_API_TOKEN is set", async () => {
    const fetchFn = vi.fn(async () => new Response(null, { status: 202 }));
    const result = await sendEmail(
      { to: "a@example.com", subject: "Hi", text: "Body" },
      {
        fetchFn,
        env: {
          MAILERSEND_API_TOKEN: "ms_test",
          EMAIL_FROM: "GroundFAQ <noreply@groundfaq.app>",
        },
      }
    );
    expect(result).toEqual({ channel: "mailersend", ok: true });
    expect(fetchFn).toHaveBeenCalledWith(
      "https://api.mailersend.com/v1/email",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer ms_test",
        }),
      })
    );
    const body = JSON.parse(String(fetchFn.mock.calls[0]?.[1]?.body));
    expect(body.from).toEqual({ email: "noreply@groundfaq.app", name: "GroundFAQ" });
    expect(body.to).toEqual([{ email: "a@example.com" }]);
  });

  it("falls back to console when no provider keys", async () => {
    const log = vi.fn();
    const result = await sendWelcomeRegisterEmail(
      {
        to: "a@example.com",
        companyName: "Acme",
        onboardingUrl: "http://localhost:3332/en/onboarding",
      },
      { env: {}, log }
    );
    expect(result.channel).toBe("console");
    expect(result.ok).toBe(true);
    expect(log).toHaveBeenCalled();
  });
});

describe("subscribeMailerLite", () => {
  it("posts subscriber with group id", async () => {
    const fetchFn = vi.fn(async () => new Response("{}", { status: 200 }));
    const result = await subscribeMailerLite(
      { email: "a@example.com", companyName: "Acme" },
      {
        fetchFn,
        env: { MAILERLITE_API_KEY: "ml_test", MAILERLITE_GROUP_ID: "12345" },
      }
    );
    expect(result.ok).toBe(true);
    const body = JSON.parse(String(fetchFn.mock.calls[0]?.[1]?.body));
    expect(body.email).toBe("a@example.com");
    expect(body.groups).toEqual(["12345"]);
  });
});
