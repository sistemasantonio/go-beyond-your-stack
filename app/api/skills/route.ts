import { NextResponse } from "next/server";
import { allSkills } from "@/lib/skills";

export async function GET() {
  return NextResponse.json({ skills: allSkills() });
}
