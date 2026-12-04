import { NextResponse } from "next/server";
import { getProfileRecord } from "@/lib/store";
import { buildCatchUpSummary } from "@/lib/learningPath";

/**
 * Extension endpoint — "still works after a day you missed": returns a
 * short recap of where the learner left off and a suggested ~20-minute
 * chunk to do right now.
 */
export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const record = await getProfileRecord(id);
  if (!record) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const catchUp = await buildCatchUpSummary(record.profile, record.path);
  return NextResponse.json({ catchUp });
}
