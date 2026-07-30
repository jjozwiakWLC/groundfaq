import { eq } from "drizzle-orm";
import { agents } from "@groundfaq/db";

import { db } from "@/lib/db";
import { DEMO_WIDGET_KEY } from "@/scripts/demo-constants";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3332";

async function resolveDemoWidgetKey(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_DEMO_WIDGET_KEY?.trim();
  if (configured) {
    return configured;
  }

  const [agent] = await db
    .select({ widgetKey: agents.widgetKey })
    .from(agents)
    .where(eq(agents.widgetKey, DEMO_WIDGET_KEY))
    .limit(1);

  return agent?.widgetKey ?? DEMO_WIDGET_KEY;
}

export async function DemoWidgetEmbed() {
  const widgetKey = await resolveDemoWidgetKey();

  return (
    <script
      src={`${appUrl}/widget.js`}
      data-widget-key={widgetKey}
      data-api-base={appUrl}
      async
    />
  );
}
