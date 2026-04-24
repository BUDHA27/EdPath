import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { applicationSchema } from "@/lib/schemas";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const applications = await prisma.application.findMany({
    where: { userId: session.user.id },
    include: { scheme: true },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ applications });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = applicationSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const { schemeId, status, notes } = parsed.data;
  const app = await prisma.application.upsert({
    where: { userId_schemeId: { userId: session.user.id, schemeId } },
    create: { userId: session.user.id, schemeId, status, notes: notes ?? null },
    update: { status, notes: notes ?? null },
  });
  return NextResponse.json({ application: app });
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { schemeId } = await req.json();
  if (!schemeId) return NextResponse.json({ error: "Missing schemeId" }, { status: 400 });
  await prisma.application.deleteMany({
    where: { userId: session.user.id, schemeId },
  });
  return NextResponse.json({ ok: true });
}
