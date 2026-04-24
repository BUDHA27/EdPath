import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rankSchemes } from "@/lib/matching";

/**
 * Returns ranked schemes for the signed-in student based on their profile.
 * Schemes scoring ≥ threshold (default 60) are included, sorted descending.
 */
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) {
    return NextResponse.json({ error: "Profile not set up", matches: [] }, { status: 400 });
  }

  const url = new URL(req.url);
  const threshold = Number(url.searchParams.get("threshold")) || 60;
  const limit = Number(url.searchParams.get("limit")) || 50;

  const schemes = await prisma.scheme.findMany({ where: { isActive: true } });
  const matches = rankSchemes(profile, schemes, threshold).slice(0, limit);

  return NextResponse.json({ matches });
}
