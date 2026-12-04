import { NextRequest, NextResponse } from "next/server";
import { updateProfileAndRegenerate } from "@/lib/profile";
import { progressSummary } from "@/lib/learningPath";
import type { Goal, UserSkill } from "@/lib/types";

interface RegenerateBody {
  goal?: Goal;
  skills?: UserSkill[];
  targetSkillIds?: number[];
}

export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = (await req.json().catch(() => ({}))) as RegenerateBody;

  const record = await updateProfileAndRegenerate(id, body);
  if (!record) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  return NextResponse.json({ ...record, summary: progressSummary(record.path) });
}
