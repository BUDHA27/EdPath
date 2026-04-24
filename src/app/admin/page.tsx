import Link from "next/link";
import { BarChart3, Bookmark, FileText, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Admin · EdPath" };

export default async function AdminDashboard() {
  const [userCount, schemeCount, bookmarkCount, recentUsers, topSchemes] = await Promise.all([
    prisma.user.count(),
    prisma.scheme.count(),
    prisma.bookmark.count(),
    prisma.user.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { profile: true },
    }),
    prisma.scheme.findMany({
      take: 5,
      include: { _count: { select: { bookmarks: true, applications: true } } },
      orderBy: { bookmarks: { _count: "desc" } },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
          <p className="mt-1 text-muted-foreground">Scheme CRUD, signups, bookmarks, usage.</p>
        </div>
        <Button asChild>
          <Link href="/admin/schemes">Manage schemes</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat icon={<Users className="h-4 w-4" />} value={userCount} label="Users" />
        <Stat icon={<FileText className="h-4 w-4" />} value={schemeCount} label="Schemes" />
        <Stat icon={<Bookmark className="h-4 w-4" />} value={bookmarkCount} label="Bookmarks" />
        <Stat icon={<BarChart3 className="h-4 w-4" />} value={topSchemes[0]?._count.applications ?? 0} label="Top scheme applications" />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Most bookmarked schemes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {topSchemes.length === 0 && (
              <p className="text-sm text-muted-foreground">No schemes yet.</p>
            )}
            {topSchemes.map((s) => (
              <Link
                key={s.id}
                href={`/schemes/${s.slug}`}
                className="flex items-center justify-between rounded-md border border-border p-3 text-sm hover:border-primary/40"
              >
                <div>
                  <div className="font-medium">{s.name}</div>
                  <div className="text-xs text-muted-foreground">{s.providerName}</div>
                </div>
                <div className="font-mono text-xs text-muted-foreground">
                  {s._count.bookmarks} saved · {s._count.applications} apps
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent signups</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentUsers.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-md border border-border p-3 text-sm"
              >
                <div>
                  <div className="font-medium">{u.name}</div>
                  <div className="text-xs text-muted-foreground">{u.email}</div>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  <div>{u.role}</div>
                  <div>{formatDate(u.createdAt)}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({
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
