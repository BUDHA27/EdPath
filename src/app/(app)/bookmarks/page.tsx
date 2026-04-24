import Link from "next/link";
import { redirect } from "next/navigation";
import { Bookmark } from "lucide-react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { SchemeCard } from "@/components/schemes/scheme-card";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { scoreScheme } from "@/lib/matching";

export const metadata = { title: "Bookmarks" };

export default async function BookmarksPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/signin");

  const [bookmarks, profile] = await Promise.all([
    prisma.bookmark.findMany({
      where: { userId: session.user.id },
      include: { scheme: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.studentProfile.findUnique({ where: { userId: session.user.id } }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Bookmarks</h1>
        <p className="mt-1 text-muted-foreground">
          Schemes you&apos;ve saved for later — {bookmarks.length} total.
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-16 text-center">
            <div className="rounded-full bg-muted p-3">
              <Bookmark className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">No bookmarks yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Browse schemes and tap the bookmark icon to save them here.
              </p>
            </div>
            <Button asChild>
              <Link href="/schemes">Browse schemes</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bookmarks.map((b) => (
            <SchemeCard
              key={b.id}
              scheme={b.scheme}
              matchScore={profile ? scoreScheme(profile, b.scheme) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
