import { appDashboardUrl } from "../notify/owner";
import { subscribeMailerLite } from "./mailerlite";
import {
  sendWelcomeLiveEmail,
  sendWelcomeRegisterEmail,
  type SendEmailDeps,
} from "./send";

/** Fire-and-forget post-register emails + MailerLite. */
export async function notifyAfterRegister(params: {
  email: string;
  companyName: string;
  locale: string;
}): Promise<void> {
  const onboardingUrl = appDashboardUrl("/onboarding", params.locale);
  await Promise.allSettled([
    sendWelcomeRegisterEmail({
      to: params.email,
      companyName: params.companyName,
      onboardingUrl,
    }),
    subscribeMailerLite({
      email: params.email,
      companyName: params.companyName,
    }),
  ]);
}

export async function notifyAfterOnboardingComplete(params: {
  email: string;
  companyName: string;
  locale?: string;
  deps?: SendEmailDeps;
}): Promise<void> {
  const dashboardUrl = appDashboardUrl("/dashboard", params.locale ?? "en");
  await sendWelcomeLiveEmail(
    {
      to: params.email,
      companyName: params.companyName,
      dashboardUrl,
    },
    params.deps
  );
}
