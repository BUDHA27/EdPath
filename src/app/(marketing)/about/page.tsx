import Link from "next/link";
import { ArrowRight, Target, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LiteracyGdpChart } from "@/components/charts/literacy-gdp-chart";
import { WageByEducationChart } from "@/components/charts/wage-by-education-chart";

export const metadata = {
  title: "About EdPath",
  description:
    "Why quality education is social and economic growth — and how EdPath connects students to the aid and insight that make it achievable.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      {/* Hero */}
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-widest text-primary">About · The theme</p>
        <h1 className="mt-2 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          Quality education is how societies and economies grow.
        </h1>
        <p className="mt-5 text-balance text-lg text-muted-foreground">
          EdPath is a minor project demo built around a single question: if education is so
          foundational to economic mobility, why is the path to it — scholarships, schemes,
          loans — so hard to see? We make that path discoverable, and we make the payoff legible.
        </p>
      </div>

      {/* Why this matters */}
      <section className="mt-16 grid gap-8 md:grid-cols-3">
        <Highlight
          icon={<Users className="h-5 w-5" />}
          title="Social"
          body="Education is the single most studied determinant of income mobility. Every extra year narrows inter-generational inequality."
        />
        <Highlight
          icon={<TrendingUp className="h-5 w-5" />}
          title="Economic"
          body="Returns-to-schooling in India sit at 8–10% per year of additional education (Mincer). That compounds over a 30-year career."
        />
        <Highlight
          icon={<Target className="h-5 w-5" />}
          title="Practical"
          body="India spends thousands of crores a year on scholarships. The bottleneck is discoverability, not money. EdPath targets that."
        />
      </section>

      {/* Chart 1 — literacy vs GDP */}
      <section className="mt-20">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Literacy correlates with prosperity.
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Adult literacy rate vs. GDP per capita (PPP, USD). World Bank / UNESCO, cross-section.
            </p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <LiteracyGdpChart />
          </CardContent>
        </Card>
        <p className="mt-3 text-xs text-muted-foreground">
          Correlation is not causation — but the link is robust across decades of development
          economics research. India (highlighted) has considerable headroom on both axes.
        </p>
      </section>

      {/* Chart 2 — wages by education */}
      <section className="mt-20">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold tracking-tight">
            Returns to education — in rupees.
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Average starting monthly wage by highest qualification in India (PLFS 2022–23 and
            Mincer-equation estimates).
          </p>
        </div>
        <Card>
          <CardContent className="p-6">
            <WageByEducationChart />
          </CardContent>
        </Card>
        <p className="mt-3 text-xs text-muted-foreground">
          Earnings roughly triple between a Class 10 completer and a PG graduate. Compounded
          over 30 years, the absolute gap runs into crores.
        </p>
      </section>

      {/* How EdPath helps */}
      <section className="mt-20 rounded-2xl border border-border bg-card p-8 sm:p-12">
        <h2 className="text-2xl font-semibold tracking-tight">How EdPath helps</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-3">
          <Step
            n="1"
            title="Profile"
            body="Tell EdPath about yourself — state, category, income, education level — in four short steps."
          />
          <Step
            n="2"
            title="Match"
            body="Our weighted algorithm scores every scheme against your profile and returns the ones you actually qualify for."
          />
          <Step
            n="3"
            title="Project"
            body="See exactly what completing further education means for your lifetime income, in absolute rupees."
          />
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/signup">Create your profile <ArrowRight className="h-4 w-4" /></Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/schemes">Browse schemes</Link>
          </Button>
        </div>
      </section>

      {/* SDG */}
      <section className="mt-20">
        <Card>
          <CardHeader>
            <CardTitle>Aligned with SDG 4 — Quality Education</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              The UN Sustainable Development Goal 4 calls for inclusive and equitable quality
              education and lifelong learning opportunities for all. EdPath supports Target 4.3
              (equal access to affordable technical, vocational and tertiary education) and Target
              4.b (scholarships for developing countries) by making India&apos;s existing public and
              private aid ecosystem legible to the students who need it.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* References */}
      <section className="mt-16">
        <h3 className="text-lg font-semibold">References</h3>
        <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
          <li>• PLFS (Periodic Labour Force Survey) 2022–23, MoSPI, Government of India</li>
          <li>• Mincer, J. (1974). Schooling, Experience, and Earnings.</li>
          <li>• National Scholarship Portal (scholarships.gov.in), UGC, AICTE, DST</li>
          <li>• World Bank EdStats &amp; UNESCO Institute for Statistics</li>
          <li>• Psacharopoulos &amp; Patrinos (2018). Returns to Investment in Education.</li>
        </ul>
      </section>
    </div>
  );
}

function Highlight({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div>
      <div className="font-mono text-3xl font-semibold text-primary">{n}</div>
      <h3 className="mt-2 text-base font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
