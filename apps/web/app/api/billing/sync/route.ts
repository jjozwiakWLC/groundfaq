import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { syncCheckoutSessionForTenant } from "@/lib/billing/sync-checkout";
import { getDashboardContext } from "@/lib/dashboard-context";
import { hasStripe } from "@/lib/stripe";

/**
 * Syncs tenant plan from a completed Checkout Session.
 * Useful locally when STRIPE_WEBHOOK_SECRET / stripe listen isn't set up yet.
 */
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

  const body = (await request.json().catch(() => null)) as { sessionId?: string } | null;
  const sessionId = body?.sessionId?.trim();
  if (!sessionId) {
    return NextResponse.json({ error: "session_id_required" }, { status: 400 });
  }

  const result = await syncCheckoutSessionForTenant(ctx.tenantId, sessionId);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status ?? 400 }
    );
  }

  return NextResponse.json({ ok: true, plan: result.plan });
}
