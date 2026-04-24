import { NextResponse } from "next/server";
import { impactSchema } from "@/lib/schemas";
import { projectTrajectory } from "@/lib/impact";

export async function POST(req: Request) {
  const parsed = impactSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const projection = projectTrajectory(parsed.data.current, parsed.data.target);
  return NextResponse.json(projection);
}
