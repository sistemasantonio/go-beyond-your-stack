import { NextRequest, NextResponse } from "next/server";
import { getProfileRecord, saveProfileRecord } from "@/lib/store";
import { progressSummary, updateStepStatus } from "@/lib/learningPath";
import type { StepStatus } from "@/lib/types";

const VALID_STATUSES: StepStatus[] = ["todo", "in_progress", "done", "skipped"];

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = (await req.json().catch(() => null)) as { stepId?: string; status?: string } | null;

  if (!body?.stepId || !body.status || !VALID_STATUSES.includes(body.status as StepStatus)) {
    return NextResponse.json(
      { error: `stepId and a valid status (${VALID_STATUSES.join(", ")}) are required` },
      { status: 400 },
    );
  }

  const record = await getProfileRecord(id);
  if (!record) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const path = updateStepStatus(record.path, body.stepId, body.status as StepStatus);
  const updated = { profile: record.profile, path };
  await saveProfileRecord(updated);

  return NextResponse.json({ ...updated, summary: progressSummary(path) });
}
