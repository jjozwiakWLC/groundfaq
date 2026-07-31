import { parseFromAddress } from "./parse-from";

export type SendEmailResult = {
  channel: "mailersend" | "resend" | "console";
  ok: boolean;
};

export type SendEmailDeps = {
  fetchFn?: typeof fetch;
  env?: NodeJS.ProcessEnv;
  log?: (message: string, data?: unknown) => void;
};

export async function sendEmail(
  params: { to: string; subject: string; text: string; html?: string },
  deps: SendEmailDeps = {}
): Promise<SendEmailResult> {
  const env = deps.env ?? process.env;
  const fetchFn = deps.fetchFn ?? fetch;
  const log = deps.log ?? console.info;
  const fromRaw =
    env.EMAIL_FROM?.trim() ||
    env.RESEND_FROM?.trim() ||
    "GroundFAQ <noreply@groundfaq.app>";
  const from = parseFromAddress(fromRaw);
  const html = params.html ?? `<pre style="font-family:sans-serif;white-space:pre-wrap">${escapeHtml(params.text)}</pre>`;

  const mailerSendToken = env.MAILERSEND_API_TOKEN?.trim();
  if (mailerSendToken) {
    try {
      const res = await fetchFn("https://api.mailersend.com/v1/email", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${mailerSendToken}`,
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({
          from: { email: from.email, ...(from.name ? { name: from.name } : {}) },
          to: [{ email: params.to }],
          subject: params.subject,
          text: params.text,
          html,
        }),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        log("[email:mailersend] failed", { status: res.status, body });
        // fall through to Resend / console
      } else {
        return { channel: "mailersend", ok: true };
      }
    } catch (error) {
      log("[email:mailersend] error", error);
    }
  }

  const resendKey = env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const res = await fetchFn("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromRaw,
          to: [params.to],
          subject: params.subject,
          text: params.text,
          html,
        }),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        log("[email:resend] failed", { status: res.status, body });
        return { channel: "resend", ok: false };
      }
      return { channel: "resend", ok: true };
    } catch (error) {
      log("[email:resend] error", error);
      return { channel: "resend", ok: false };
    }
  }

  log("[email:console]", { to: params.to, subject: params.subject, text: params.text });
  return { channel: "console", ok: true };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type LeadNotifyPayload = {
  to: string;
  summary: string;
  email?: string | null;
  phone?: string | null;
  note?: string | null;
  leadsUrl: string;
};

export async function sendLeadNotification(
  payload: LeadNotifyPayload,
  deps: SendEmailDeps = {}
): Promise<SendEmailResult> {
  const subject = `New GroundFAQ lead: ${payload.summary.slice(0, 80)}`;
  const lines = [
    "New lead from your GroundFAQ widget.",
    "",
    `Summary: ${payload.summary}`,
    payload.email ? `Email: ${payload.email}` : null,
    payload.phone ? `Phone: ${payload.phone}` : null,
    payload.note ? `Note: ${payload.note}` : null,
    "",
    `Open leads: ${payload.leadsUrl}`,
  ].filter((line): line is string => line !== null);

  return sendEmail({ to: payload.to, subject, text: lines.join("\n") }, deps);
}

export async function sendPasswordResetEmail(
  payload: { to: string; resetUrl: string },
  deps: SendEmailDeps = {}
): Promise<SendEmailResult> {
  const subject = "Reset your GroundFAQ password";
  const text = [
    "Reset your GroundFAQ password using this link:",
    "",
    payload.resetUrl,
    "",
    "This link expires in 1 hour. If you did not request a reset, ignore this email.",
  ].join("\n");

  return sendEmail({ to: payload.to, subject, text }, deps);
}

export type GapNotifyPayload = {
  to: string;
  question: string;
  gapsUrl: string;
};

export async function sendGapNotification(
  payload: GapNotifyPayload,
  deps: SendEmailDeps = {}
): Promise<SendEmailResult> {
  const subject = `GroundFAQ knowledge gap: ${payload.question.slice(0, 80)}`;
  const text = [
    "A visitor asked something your sources could not answer.",
    "",
    `Question: ${payload.question}`,
    "",
    `Review gaps: ${payload.gapsUrl}`,
  ].join("\n");
  return sendEmail({ to: payload.to, subject, text }, deps);
}

export async function sendTeamInviteEmail(
  payload: { to: string; inviteUrl: string; tenantName: string },
  deps: SendEmailDeps = {}
): Promise<SendEmailResult> {
  const subject = `Join ${payload.tenantName} on GroundFAQ`;
  const text = [
    `You've been invited to ${payload.tenantName} on GroundFAQ.`,
    "",
    "Accept the invite:",
    payload.inviteUrl,
    "",
    "This link expires in 7 days.",
  ].join("\n");
  return sendEmail({ to: payload.to, subject, text }, deps);
}

export async function sendWelcomeRegisterEmail(
  payload: { to: string; companyName: string; onboardingUrl: string },
  deps: SendEmailDeps = {}
): Promise<SendEmailResult> {
  const subject = "Welcome to GroundFAQ — finish setup";
  const text = [
    `Hi — welcome to GroundFAQ (${payload.companyName}).`,
    "",
    "Your workspace is ready. Next step: choose a plan (or continue on Free), add a FAQ/help URL, and install the widget.",
    "",
    `Continue onboarding: ${payload.onboardingUrl}`,
    "",
    "Tip: index /faq or /help — not a full product catalog — so answers stay accurate and costs stay sane.",
    "",
    "— GroundFAQ",
  ].join("\n");
  return sendEmail({ to: payload.to, subject, text }, deps);
}

export async function sendWelcomeLiveEmail(
  payload: { to: string; companyName: string; dashboardUrl: string },
  deps: SendEmailDeps = {}
): Promise<SendEmailResult> {
  const subject = "You're live on GroundFAQ";
  const text = [
    `Nice work — ${payload.companyName} is set up on GroundFAQ.`,
    "",
    "Your widget can answer from indexed sources (with citations) or capture a lead when it doesn't know.",
    "",
    `Open dashboard: ${payload.dashboardUrl}`,
    "",
    "Each week we'll email open knowledge gaps — questions visitors asked that aren't covered yet.",
    "",
    "— GroundFAQ",
  ].join("\n");
  return sendEmail({ to: payload.to, subject, text }, deps);
}

export type GapsDigestItem = {
  intentKey: string;
  count: number;
  sampleQuestions: string[];
};

export function buildWeeklyGapsDigestHtml(payload: {
  companyName: string;
  gapsUrl: string;
  items: GapsDigestItem[];
}): string {
  const rows =
    payload.items.length === 0
      ? `<p style="margin:0;color:#5c6470;font-size:15px;line-height:1.5">No open knowledge gaps this week. Coverage looks solid — keep the widget catching FAQ traffic.</p>`
      : `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 8px">
${payload.items
  .map((item, i) => {
    const sample = escapeHtml(item.sampleQuestions[0] ?? item.intentKey);
    const also = item.sampleQuestions
      .slice(1, 3)
      .map((q) => escapeHtml(q))
      .join(" · ");
    return `<tr>
  <td style="padding:12px 0;border-bottom:1px solid #e5e7eb;vertical-align:top">
    <div style="font-size:12px;font-weight:700;color:#2563eb;letter-spacing:0.04em;text-transform:uppercase">${i + 1} · asked ${item.count}×</div>
    <div style="margin-top:4px;font-size:15px;font-weight:600;color:#0c0f0c;line-height:1.4">${sample}</div>
    ${also ? `<div style="margin-top:4px;font-size:13px;color:#5c6470">Also: ${also}</div>` : ""}
  </td>
</tr>`;
  })
  .join("\n")}
</table>
<p style="margin:16px 0 0;color:#5c6470;font-size:14px;line-height:1.5">Each gap is a content opportunity — or a lead waiting to happen. Add a page that answers it, then mark the gap resolved.</p>`;

  return `<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#fafafa;font-family:Segoe UI,Helvetica,Arial,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden">
        <tr><td style="padding:20px 24px;background:#0c0f0c;color:#fff">
          <div style="font-size:18px;font-weight:700;letter-spacing:-0.02em">GroundFAQ</div>
          <div style="margin-top:4px;font-size:13px;opacity:0.75">Weekly knowledge report</div>
        </td></tr>
        <tr><td style="padding:24px">
          <h1 style="margin:0 0 8px;font-size:22px;line-height:1.25;color:#0c0f0c">What visitors asked that you don't cover yet</h1>
          <p style="margin:0 0 20px;font-size:14px;color:#5c6470">${escapeHtml(payload.companyName)} · last 7 days</p>
          ${rows}
          <p style="margin:24px 0 0">
            <a href="${escapeHtml(payload.gapsUrl)}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 18px;border-radius:999px">Review gaps in dashboard</a>
          </p>
        </td></tr>
        <tr><td style="padding:16px 24px;border-top:1px solid #e5e7eb;font-size:12px;color:#5c6470">
          You're receiving this because weekly gap digests are on for your workspace.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

export async function sendWeeklyGapsDigest(
  payload: {
    to: string;
    companyName: string;
    gapsUrl: string;
    items: GapsDigestItem[];
  },
  deps: SendEmailDeps = {}
): Promise<SendEmailResult> {
  const n = payload.items.length;
  const subject =
    n === 0
      ? `GroundFAQ: ${payload.companyName} — no open gaps this week`
      : `GroundFAQ: ${n} question${n === 1 ? "" : "s"} your FAQ still misses`;

  const text =
    n === 0
      ? [
          `Weekly knowledge report for ${payload.companyName}.`,
          "",
          "No open knowledge gaps this week. Coverage looks solid.",
          "",
          `Dashboard: ${payload.gapsUrl}`,
        ].join("\n")
      : [
          `Weekly knowledge report for ${payload.companyName}.`,
          "",
          "Visitors asked about topics your sources don't cover yet:",
          "",
          ...payload.items.flatMap((item, i) => {
            const sample = item.sampleQuestions[0] ?? item.intentKey;
            return [
              `${i + 1}. (${item.count}×) ${sample}`,
              item.sampleQuestions.length > 1
                ? `   Also: ${item.sampleQuestions.slice(1, 3).join(" · ")}`
                : null,
            ].filter((line): line is string => line !== null);
          }),
          "",
          "Add pages that answer these — each gap is content or a lead.",
          "",
          `Review gaps: ${payload.gapsUrl}`,
        ].join("\n");

  return sendEmail(
    {
      to: payload.to,
      subject,
      text,
      html: buildWeeklyGapsDigestHtml(payload),
    },
    deps
  );
}
