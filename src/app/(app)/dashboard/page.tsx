import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  ClipboardList,
  IndianRupee,
  TrendingUp,
  UserCog,
} from "lucide-react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rankSchemes } from "@/lib/matching";
import { projectTrajectory, educationLevelLabels, toLakhs } from "@/lib/impact";
import { ProfileRing } from "@/components/profile/profile-ring";
import { SchemeCard } from "@/components/schemes/scheme-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import type { EducationLevel } from "@prisma/client";

export const metadata = { title: "Dashboard" };

const PROFILE_FIELDS = [
  "gender",
  "state",
  "district",
  "category",
  "religion",
  "educationLevel",
  "stream",
  "lastPercentage",
  "annualIncome",
  "parentOccupation",
  "dob",
] as const;

function computeCompleteness(p: Record<string, unknown>): number {
  const filled = PROFILE_FIELDS.filter((f) => {
    const v = p[f];
    return v !== null && v !== undefined && v !== "";
  }).length;
  return Math.round((filled / PROFILE_FIELDS.length) * 100);
}

// Heuristic: assume the "next" education level as the target.
const nextLevel: Record<EducationLevel, EducationLevel> = {
  CLASS_10: "CLASS_12",
  CLASS_12: "UG",
  UG: "PG",
  PG: "PHD",
  PHD: "PHD",
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) redirect("/onboarding");

  const [schemes, bookmarkCount, applications] = await Promise.all([
    prisma.scheme.findMany({ where: { isActive: true } }),
    prisma.bookmark.count({ where: { userId: session.user.id } }),
    prisma.application.findMany({ where: { userId: session.user.id } }),
  ]);

  const ranked = rankSchemes(profile, schemes).slice(0, 3);
  const completeness = computeCompleteness(profile as unknown as Record<string, unknown>);
  const inProgress = applications.filter((a) =>
    ["PLANNING", "IN_PROGRESS", "SUBMITTED"].includes(a.status),
  ).length;

  // Aggregate potential aid across top matches
  const potentialAid = ranked.reduce((sum, s) => sum + (s.benefitAmount ?? 0), 0);

  // Quick impact preview — current level vs the logical next level
  const target = nextLevel[profile.educationLevel];
  const preview = projectTrajectory(profile.educationLevel, target);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Greeting */}
      <div className="mb-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
            Hi, {session.user.name?.split(" ")[0]}
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Here&apos;s how your scholarship search is going and what education can mean for your earnings.
          </p>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
          <ProfileRing percent={completeness} label="complete" />
          <div>
            <div className="text-sm font-medium">Profile completeness</div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Fill in more fields to improve your match quality.
            </p>
            {completeness < 100 && (
              <Button variant="link" size="sm" className="h-auto px-0" asChild>
                <Link href="/profile">Update profile</Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon={<Bookmark className="h-4 w-4" />} value={bookmarkCount} label="Bookmarked" />
        <StatCard icon={<ClipboardList className="h-4 w-4" />} value={inProgress} label="In progress" />
        <StatCard
          icon={<IndianRupee className="h-4 w-4" />}
          value={formatINR(potentialAid)}
          label="Potential aid (top 3)"
        />
        <StatCard
          icon={<TrendingUp className="h-4 w-4" />}
          value={`+₹${toLakhs(preview.delta)}L`}
          label={`Uplift vs ${educationLevelLabels[target]}`}
        />
      </div>

      {/* Content grid */}
      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {/* Matched schemes */}
        <section className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight">Top matches for you</h2>
            <Button variant="link" size="sm" asChild>
              <Link href="/schemes">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
          {ranked.length === 0 ? (
            <Card>
              <CardContent className="p-10 text-center text-muted-foreground">
                No schemes meeting your profile cleared the 60% match threshold yet.
                <Button className="mt-4" variant="outline" asChild>
                  <Link href="/schemes">Browse all schemes</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {ranked.map((s) => (
                <SchemeCard key={s.id} scheme={s} matchScore={s.matchScore} />
              ))}
            </div>
          )}
        </section>

        {/* Sidebar widgets */}
        <aside className="space-y-6">
          {/* Mini impact */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Income projection</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="text-muted-foreground">
                From {educationLevelLabels[profile.educationLevel]} to{" "}
                {educationLevelLabels[target]} over 30 years:
              </p>
              <div className="rounded-md bg-muted/50 p-3">
                <div className="font-mono text-2xl font-semibold tabular-nums">
                  +₹{toLakhs(preview.delta)} L
                </div>
                <div className="text-xs text-muted-foreground">
                  {preview.upliftPct}% more lifetime earnings
                </div>
              </div>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/impact">
                  Open calculator <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Quick actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Button variant="outline" className="justify-between" asChild>
                <Link href="/schemes">Browse schemes <ArrowRight className="h-3.5 w-3.5" /></Link>
              </Button>
              <Button variant="outline" className="justify-between" asChild>
                <Link href="/profile"><span className="inline-flex items-center gap-2"><UserCog className="h-3.5 w-3.5" /> Update profile</span><ArrowRight className="h-3.5 w-3.5" /></Link>
              </Button>
              <Button variant="outline" className="justify-between" asChild>
                <Link href="/impact">Income calculator <ArrowRight className="h-3.5 w-3.5" /></Link>
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: React.ReactNode;
  label: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
          {icon}
          {label}
        </div>
        <div className="mt-2 font-mono text-2xl font-semibold tabular-nums">{value}</div>
      </CardContent>
    </Card>
  );
}
