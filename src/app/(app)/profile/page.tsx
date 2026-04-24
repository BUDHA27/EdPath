import { redirect } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatINR } from "@/lib/utils";
import { educationLevelLabels } from "@/lib/impact";

export const metadata = { title: "Your profile" };

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");

  const [user, profile] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id } }),
    prisma.studentProfile.findUnique({ where: { userId: session.user.id } }),
  ]);

  if (!profile) redirect("/onboarding");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
          <p className="mt-1 text-muted-foreground">The data we use to match you to schemes.</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/onboarding">Update</Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Section title="Account">
          <Row label="Name" value={user?.name} />
          <Row label="Email" value={user?.email} />
          <Row label="Role" value={<Badge variant="secondary">{user?.role}</Badge>} />
        </Section>

        <Section title="Personal">
          <Row label="Date of birth" value={formatDate(profile.dob ?? undefined)} />
          <Row label="Gender" value={profile.gender} />
          <Row label="State" value={profile.state} />
          <Row label="District" value={profile.district ?? "—"} />
        </Section>

        <Section title="Social">
          <Row label="Category" value={profile.category} />
          <Row label="Religion" value={profile.religion ?? "—"} />
          <Row label="Disability" value={profile.disability ? "Yes" : "No"} />
          <Row label="Minority" value={profile.minority ? "Yes" : "No"} />
        </Section>

        <Section title="Academic">
          <Row label="Education level" value={educationLevelLabels[profile.educationLevel]} />
          <Row label="Stream" value={profile.stream ?? "—"} />
          <Row
            label="Last percentage"
            value={profile.lastPercentage ? `${profile.lastPercentage}%` : "—"}
          />
        </Section>

        <Section title="Financial" className="md:col-span-2">
          <Row label="Annual family income" value={<span className="font-mono">{formatINR(profile.annualIncome)}</span>} />
          <Row label="Parent / guardian occupation" value={profile.parentOccupation ?? "—"} />
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">{children}</CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-2 last:border-0 last:pb-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}
