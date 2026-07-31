import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { tenants } from "@groundfaq/db";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getDashboardContext } from "@/lib/dashboard-context";
import { getStripe, hasStripe } from "@/lib/stripe";

const bodySchema = z.object({
  locale: z.string().min(2).max(5).optional(),
});

export async function POST(request: Request) {
  if (!hasStripe()) {
    return NextResponse.json({ error: "payments_not_configured" }, { status: 503 });
  }

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const ctx = await getDashboardContext();
  if (!ctx) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
  const locale = parsed.success ? (parsed.data.locale ?? "en") : "en";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3332";

  const [tenant] = await db.select().from(tenants).where(eq(tenants.id, ctx.tenantId)).limit(1);
  if (!tenant?.stripeCustomerId) {
    return NextResponse.json({ error: "no_customer" }, { status: 400 });
  }

  try {
    const portal = await getStripe().billingPortal.sessions.create({
      customer: tenant.stripeCustomerId,
      return_url: `${appUrl}/${locale}/dashboard`,
    });
    return NextResponse.json({ url: portal.url });
  } catch (error) {
    console.error("[billing/portal]", error);
    return NextResponse.json({ error: "portal_failed" }, { status: 500 });
  }
}
