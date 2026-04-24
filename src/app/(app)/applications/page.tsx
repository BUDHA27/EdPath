import { redirect } from "next/navigation";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ApplicationsBoard } from "@/components/schemes/applications-board";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");

  const applications = await prisma.application.findMany({
    where: { userId: session.user.id },
    include: { scheme: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Applications</h1>
        <p className="mt-1 text-muted-foreground">
          Track each scheme you&apos;re applying to — five stages, from planning to outcome.
        </p>
      </div>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-16 text-center">
            <div className="rounded-full bg-muted p-3">
              <ClipboardList className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">No applications yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Pick a scheme and mark it as applied to start tracking.
              </p>
            </div>
            <Button asChild>
              <Link href="/schemes">Browse schemes</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ApplicationsBoard applications={applications} />
      )}
    </div>
  );
}
