import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ImpactCalculator } from "@/components/impact/impact-calculator";
import type { EducationLevel } from "@prisma/client";

export const metadata = {
  title: "Income impact calculator",
  description: "See how completing further education translates to lifetime earnings in India.",
};

export default async function ImpactPage() {
  const session = await getServerSession(authOptions);
  const profile = session
    ? await prisma.studentProfile.findUnique({ where: { userId: session.user.id } })
    : null;

  const defaultCurrent: EducationLevel = profile?.educationLevel ?? "CLASS_12";

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm uppercase tracking-widest text-primary">Income impact</p>
        <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">
          See what education is worth — in rupees.
        </h1>
        <p className="mt-4 text-muted-foreground">
          Projected 30-year cumulative earnings at your current versus target education level.
          Starting wages and growth rates are drawn from PLFS 2022–23 and the Mincer-equation
          literature on returns to education in India.
        </p>
      </div>
      <ImpactCalculator defaultCurrent={defaultCurrent} />
    </div>
  );
}
