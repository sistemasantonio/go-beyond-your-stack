import { NextResponse } from "next/server";
import { getProfileRecord } from "@/lib/store";
import { progressSummary } from "@/lib/learningPath";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const record = await getProfileRecord(id);
  if (!record) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }
  return NextResponse.json({ ...record, summary: progressSummary(record.path) });
}
