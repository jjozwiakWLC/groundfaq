import { NextResponse } from "next/server";
import { runWeeklyGapsDigests } from "@/lib/email/weekly-gaps";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    // Local / unset: allow only in development
    return process.env.NODE_ENV !== "production";
  }
  const header = request.headers.get("authorization") ?? "";
  return header === `Bearer ${secret}`;
}

async function handle(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const stats = await runWeeklyGapsDigests();
    return NextResponse.json({ ok: true, ...stats });
  } catch (error) {
    console.error("[cron/weekly-gaps]", error);
    return NextResponse.json({ error: "digest_failed" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
