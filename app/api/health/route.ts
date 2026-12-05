import { NextResponse } from "next/server";
import { upstashConfigured } from "@/lib/upstash";

/** Lightweight diagnostic endpoint: which storage backend is active here. */
export async function GET() {
  return NextResponse.json({
    upstashConfigured,
    isVercel: Boolean(process.env.VERCEL),
    vercelEnv: process.env.VERCEL_ENV ?? null,
    region: process.env.VERCEL_REGION ?? null,
  });
}
