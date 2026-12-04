import { NextRequest, NextResponse } from "next/server";
import { updateProfileAndRegenerate } from "@/lib/profile";
import { progressSummary } from "@/lib/learningPath";
import { firstIssueMessage, regenerateProfileSchema } from "@/lib/validation";

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const json = await req.json().catch(() => ({}));
  const parsed = regenerateProfileSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: firstIssueMessage(parsed.error) }, { status: 400 });
  }

  const record = await updateProfileAndRegenerate(id, parsed.data);
  if (!record) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  return NextResponse.json({ ...record, summary: progressSummary(record.path) });
}
