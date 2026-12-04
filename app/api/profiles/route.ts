import { NextRequest, NextResponse } from "next/server";
import { createProfile } from "@/lib/profile";
import { listProfiles } from "@/lib/store";
import { createProfileSchema, firstIssueMessage } from "@/lib/validation";

export async function GET() {
  const records = await listProfiles();
  return NextResponse.json({
    profiles: records.map((r) => ({ id: r.profile.id, displayName: r.profile.displayName })),
  });
}

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = createProfileSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: firstIssueMessage(parsed.error) }, { status: 400 });
  }

  const { record, agentUsed, agentNote } = await createProfile(parsed.data);

  return NextResponse.json({ record, agentUsed, agentNote }, { status: 201 });
}
