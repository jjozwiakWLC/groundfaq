import { sendGapNotification } from "../email/send";
import { appDashboardUrl, getTenantName, getTenantOwnerEmail } from "./owner";
import { notifySlackGap } from "./slack-gaps";

/** Notify owner (email) + optional Slack when a *new* knowledge gap appears. */
export async function alertNewKnowledgeGap(params: {
  tenantId: string;
  question: string;
}): Promise<void> {
  const { tenantId, question } = params;
  const gapsUrl = appDashboardUrl("/dashboard/gaps");
  const [ownerEmail, tenantName] = await Promise.all([
    getTenantOwnerEmail(tenantId),
    getTenantName(tenantId),
  ]);

  if (ownerEmail) {
    await sendGapNotification({
      to: ownerEmail,
      question,
      gapsUrl,
    }).catch((err) => console.error("[gaps] email notify failed", err));
  }

  await notifySlackGap({
    question,
    gapsUrl,
    tenantName: tenantName ?? undefined,
  });
}
