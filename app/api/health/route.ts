import { NextResponse } from "next/server";
import { upstashConfigured } from "@/lib/upstash";

/** Lightweight diagnostic endpoint: which storage backend is active here. */
export async function GET() {
  return NextResponse.json({
    upstashConfigured,
    envVarsSeen: {
      UPSTASH_REDIS_REST_URL: Boolean(process.env.UPSTASH_REDIS_REST_URL),
      KV_REST_API_URL: Boolean(process.env.KV_REST_API_URL),
    },
    isVercel: Boolean(process.env.VERCEL),
    vercelEnv: process.env.VERCEL_ENV ?? null,
    region: process.env.VERCEL_REGION ?? null,
  });
}
