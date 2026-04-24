import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { OnboardingForm } from "./form";

export const metadata = { title: "Complete your profile" };

export default async function OnboardingPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
  });
  // If already onboarded, jump straight to the dashboard.
  if (profile) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <p className="text-sm text-muted-foreground">Welcome, {session.user.name}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Set up your profile</h1>
        <p className="mt-2 text-muted-foreground">
          Four quick steps. We&apos;ll use this to match you to scholarships, skill programs, and loans.
        </p>
      </div>
      <OnboardingForm />
    </div>
  );
}
