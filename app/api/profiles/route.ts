import { NextRequest, NextResponse } from "next/server";
import { createProfile } from "@/lib/profile";
import { listProfiles } from "@/lib/store";
import type { Goal, UserSkill } from "@/lib/types";

interface CreateBody {
  displayName?: string;
  goal?: Goal;
  skills?: UserSkill[];
  targetSkillIds?: number[];
}

export async function GET() {
  const records = await listProfiles();
  return NextResponse.json({
    profiles: records.map((r) => ({ id: r.profile.id, displayName: r.profile.displayName })),
  });
}

export async function POST(req: NextRequest) {
  let body: CreateBody;
  try {
    body = (await req.json()) as CreateBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.displayName?.trim()) {
    return NextResponse.json({ error: "displayName is required" }, { status: 400 });
  }
  if (!body.goal?.description?.trim()) {
    return NextResponse.json({ error: "goal.description is required" }, { status: 400 });
  }

  const { record, agentUsed, agentNote } = await createProfile({
    displayName: body.displayName.trim(),
    goal: body.goal,
    skills: body.skills ?? [],
    targetSkillIds: body.targetSkillIds,
  });

  return NextResponse.json({ record, agentUsed, agentNote }, { status: 201 });
}
