import { Suspense } from "react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rankSchemes } from "@/lib/matching";
import { SchemeCard } from "@/components/schemes/scheme-card";
import { SchemesFilter } from "@/components/schemes/schemes-filter";
import { Skeleton } from "@/components/ui/skeleton";
import type { Prisma } from "@prisma/client";
import { INDIAN_STATES } from "@/lib/constants";

export const metadata = { title: "Browse schemes" };

type SearchParams = Promise<{
  q?: string;
  type?: string;
  provider?: string;
  state?: string;
  level?: string;
  category?: string;
}>;

export default async function SchemesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const session = await getServerSession(authOptions);

  const where: Prisma.SchemeWhereInput = { isActive: true };
  if (params.q) {
    where.OR = [
      { name: { contains: params.q } },
      { providerName: { contains: params.q } },
      { description: { contains: params.q } },
    ];
  }
  if (params.type) where.type = params.type as Prisma.SchemeWhereInput["type"];
  if (params.provider) where.provider = params.provider as Prisma.SchemeWhereInput["provider"];
  if (params.state) where.OR = [...(where.OR ?? []), { state: params.state }, { state: null }];
  if (params.level) where.educationLevels = { contains: params.level };
  if (params.category) where.categories = { contains: params.category };

  const schemes = await prisma.scheme.findMany({
    where,
    orderBy: [{ provider: "asc" }, { name: "asc" }],
  });

  // If logged in with a profile, compute match scores for sorting/display
  const profile = session
    ? await prisma.studentProfile.findUnique({ where: { userId: session.user.id } })
    : null;

  const ranked = profile
    ? rankSchemes(profile, schemes, 0).sort((a, b) => b.matchScore - a.matchScore)
    : schemes.map((s) => ({ ...s, matchScore: undefined as number | undefined }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Scholarships & schemes</h1>
        <p className="mt-1 text-muted-foreground">
          {schemes.length} active {schemes.length === 1 ? "scheme" : "schemes"}
          {profile && ", ranked by how well they fit your profile"}.
        </p>
      </div>

      <Suspense fallback={<Skeleton className="h-16 w-full" />}>
        <SchemesFilter states={INDIAN_STATES as unknown as string[]} />
      </Suspense>

      {ranked.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-border p-12 text-center">
          <p className="text-muted-foreground">No schemes match your filters.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ranked.map((s) => (
            <SchemeCard key={s.id} scheme={s} matchScore={s.matchScore} />
          ))}
        </div>
      )}
    </div>
  );
}
