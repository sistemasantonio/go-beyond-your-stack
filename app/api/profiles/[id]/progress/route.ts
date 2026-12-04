import { NextRequest, NextResponse } from "next/server";
import { getProfileRecord, saveProfileRecord } from "@/lib/store";
import { progressSummary, updateStepStatus } from "@/lib/learningPath";
import { firstIssueMessage, progressUpdateSchema } from "@/lib/validation";

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const json = await req.json().catch(() => null);
  const parsed = progressUpdateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: firstIssueMessage(parsed.error) }, { status: 400 });
  }

  const record = await getProfileRecord(id);
  if (!record) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const path = updateStepStatus(record.path, parsed.data.stepId, parsed.data.status);
  const updated = { profile: record.profile, path };
  await saveProfileRecord(updated);

  return NextResponse.json({ ...updated, summary: progressSummary(path) });
}
