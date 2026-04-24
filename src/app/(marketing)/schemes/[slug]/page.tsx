import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink, Building2, Calendar, IndianRupee, MapPin } from "lucide-react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { explainMatch, rankSchemes, scoreScheme } from "@/lib/matching";
import { formatDate, formatINR, daysUntil } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { BookmarkButton, ApplicationButton } from "@/components/schemes/scheme-actions";
import { SchemeCard } from "@/components/schemes/scheme-card";
import { EligibilityCheck } from "@/components/schemes/eligibility-check";

export default async function SchemeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getServerSession(authOptions);

  const scheme = await prisma.scheme.findUnique({ where: { slug } });
  if (!scheme) notFound();

  const profile = session
    ? await prisma.studentProfile.findUnique({ where: { userId: session.user.id } })
    : null;

  const [bookmark, application, related] = await Promise.all([
    session
      ? prisma.bookmark.findUnique({
          where: { userId_schemeId: { userId: session.user.id, schemeId: scheme.id } },
        })
      : null,
    session
      ? prisma.application.findUnique({
          where: { userId_schemeId: { userId: session.user.id, schemeId: scheme.id } },
        })
      : null,
    prisma.scheme.findMany({
      where: { isActive: true, type: scheme.type, id: { not: scheme.id } },
      take: 8,
    }),
  ]);

  const criteria = profile ? explainMatch(profile, scheme) : null;
  const matchScore = profile ? scoreScheme(profile, scheme) : null;
  const relatedRanked = profile ? rankSchemes(profile, related, 0).slice(0, 3) : related.slice(0, 3);
  const docs: string[] = JSON.parse(scheme.documentsRequired);
  const days = daysUntil(scheme.deadline ?? undefined);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <div className="mb-6 text-sm text-muted-foreground">
        <Link href="/schemes" className="hover:text-foreground">All schemes</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{scheme.name}</span>
      </div>

      {/* Deadline strip */}
      {scheme.deadline && days !== null && days >= 0 && (
        <div className="mb-6 flex items-center gap-2 rounded-md border border-border bg-muted/40 px-4 py-2.5 text-sm">
          <Calendar className="h-4 w-4 text-primary" />
          <span className="font-medium">Apply by {formatDate(scheme.deadline)}</span>
          <span className="text-muted-foreground">·</span>
          <span className="font-mono text-muted-foreground">{days} days left</span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        {/* Main */}
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{scheme.type.replace("_", " ")}</Badge>
            <Badge variant="outline">{scheme.provider}</Badge>
            {matchScore !== null && (
              <Badge variant={matchScore >= 70 ? "default" : "outline"}>
                {matchScore}% match
              </Badge>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{scheme.name}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5" /> {scheme.providerName}
            </span>
            {scheme.state && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> {scheme.state}
              </span>
            )}
            {scheme.benefitAmount != null && (
              <span className="inline-flex items-center gap-1.5">
                <IndianRupee className="h-3.5 w-3.5" />
                <span className="font-mono">{formatINR(scheme.benefitAmount)}</span>
              </span>
            )}
          </p>

          <div className="mt-8">
            <Tabs defaultValue="overview">
              <TabsList className="flex w-full flex-wrap justify-start">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="eligibility">Eligibility</TabsTrigger>
                <TabsTrigger value="benefits">Benefits</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="apply">How to apply</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="pt-6">
                <p className="text-sm leading-relaxed text-foreground/90">{scheme.description}</p>
              </TabsContent>

              <TabsContent value="eligibility" className="pt-6">
                <ul className="space-y-2 text-sm">
                  <EligibilityRow label="Income limit" value={scheme.maxIncome ? `₹${scheme.maxIncome.toLocaleString("en-IN")}/year` : "No limit"} />
                  <EligibilityRow label="Categories" value={scheme.categories.replace(/,/g, ", ")} />
                  <EligibilityRow label="Education level" value={scheme.educationLevels.replace(/,/g, ", ")} />
                  <EligibilityRow label="Gender" value={scheme.genders.replace(/,/g, ", ")} />
                  <EligibilityRow label="State" value={scheme.state ?? "Pan-India"} />
                  {scheme.disabilityRequired && <EligibilityRow label="Disability" value="Required" />}
                  {scheme.minorityRequired && <EligibilityRow label="Minority status" value="Required" />}
                </ul>
              </TabsContent>

              <TabsContent value="benefits" className="pt-6">
                <p className="text-sm leading-relaxed">{scheme.benefits}</p>
              </TabsContent>

              <TabsContent value="documents" className="pt-6">
                <ul className="list-disc space-y-1.5 pl-5 text-sm">
                  {docs.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </TabsContent>

              <TabsContent value="apply" className="pt-6">
                <p className="text-sm">
                  Applications for this scheme are handled on the official portal. Click below to
                  open the application form in a new tab.
                </p>
                <Button className="mt-4" asChild>
                  <a href={scheme.applicationUrl} target="_blank" rel="noopener noreferrer">
                    Open application portal <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          {session && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Your actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <BookmarkButton schemeId={scheme.id} initial={!!bookmark} />
                <ApplicationButton schemeId={scheme.id} initial={application?.status ?? null} />
                <Button variant="outline" className="w-full" asChild>
                  <a href={scheme.applicationUrl} target="_blank" rel="noopener noreferrer">
                    Apply on portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          )}

          {criteria && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Eligibility check</CardTitle>
              </CardHeader>
              <CardContent>
                <EligibilityCheck criteria={criteria} />
              </CardContent>
            </Card>
          )}

          {relatedRanked.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Similar schemes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {relatedRanked.map((r) => (
                  <Link
                    key={r.id}
                    href={`/schemes/${r.slug}`}
                    className="block rounded-md border border-border p-3 text-sm hover:border-primary/40"
                  >
                    <div className="font-medium">{r.name}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{r.providerName}</div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </aside>
      </div>

      <Separator className="my-12" />

      <section>
        <h2 className="text-xl font-semibold tracking-tight">More like this</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.slice(0, 3).map((r) => (
            <SchemeCard
              key={r.id}
              scheme={r}
              matchScore={profile ? scoreScheme(profile, r) : undefined}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function EligibilityRow({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-start justify-between gap-4 border-b border-border/60 py-2 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </li>
  );
}
