import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { schemeSchema } from "@/lib/schemas";
import { slugify } from "@/lib/utils";

export async function GET() {
  const schemes = await prisma.scheme.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ schemes });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schemeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const scheme = await prisma.scheme.create({
    data: {
      ...d,
      slug: d.slug || slugify(d.name),
      state: d.state ?? null,
      benefitAmount: d.benefitAmount ?? null,
      minIncome: d.minIncome ?? null,
      maxIncome: d.maxIncome ?? null,
      deadline: d.deadline ? new Date(d.deadline) : null,
    },
  });

  return NextResponse.json({ scheme });
}
