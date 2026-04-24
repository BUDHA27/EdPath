import Link from "next/link";
import { ArrowRight, TrendingUp, Target, ClipboardList, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/db";

export default async function LandingPage() {
  const [schemeCount, userCount] = await Promise.all([
    prisma.scheme.count({ where: { isActive: true } }),
    prisma.user.count(),
  ]);

  const totalAid = await prisma.scheme.aggregate({
    _sum: { benefitAmount: true },
    where: { isActive: true },
  });
  const totalCr = Math.round((totalAid._sum.benefitAmount ?? 0) / 10_000_000);

  return (
    <>
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-xs backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span className="text-muted-foreground">Aligned with SDG 4 · Quality Education</span>
            </div>
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
              Find every scholarship
              <br />
              you&apos;re eligible for.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-balance text-base text-muted-foreground sm:text-lg">
              EdPath matches your profile to scholarships, skill programs, and loans across
              India — and shows you exactly what education does for your future earnings.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" asChild>
                <Link href="/signup">
                  Start free <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/about">See how it works</Link>
              </Button>
            </div>
          </div>

          {/* Stats band */}
          <div className="mx-auto mt-20 grid max-w-3xl grid-cols-1 gap-6 rounded-2xl border border-border bg-card/60 p-6 backdrop-blur sm:grid-cols-3">
            <Stat value={`${schemeCount}+`} label="schemes tracked" />
            <Stat value="36" label="states & UTs covered" />
            <Stat value={`₹${totalCr || 20}+ Cr`} label="in aid catalogued" />
          </div>
        </div>
      </section>

      {/* Feature trio */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Education you can measure.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Three focused tools, built to make financial aid and education returns legible.
          </p>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <Feature
            icon={<Target className="h-5 w-5" />}
            title="Smart Matching"
            desc="A weighted algorithm scores every scheme against your profile across income, category, state, education level, and more."
          />
          <Feature
            icon={<TrendingUp className="h-5 w-5" />}
            title="Income Impact"
            desc="Project 30-year earnings at your current vs. targeted education level. See in rupees what a degree is worth."
          />
          <Feature
            icon={<ClipboardList className="h-5 w-5" />}
            title="Track Applications"
            desc="Bookmark schemes, track applications across five stages — Planning, In Progress, Submitted, Approved, Rejected."
          />
        </div>
      </section>

      {/* Theme connection */}
      <section className="border-t border-border bg-muted/40">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Quality education is how economies grow.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Every additional year of schooling raises lifetime earnings by roughly 8–10% in
              India (World Bank, Mincer equation estimates). EdPath makes that link visible and
              actionable — connect to aid, then project what completing further education actually
              does for you.
            </p>
            <div className="mt-6">
              <Button variant="outline" asChild>
                <Link href="/about">
                  Read the theme paper <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <ul className="grid gap-4">
            {[
              "20+ central, state, and private schemes in one searchable index",
              "Weighted eligibility scoring — no more guesswork",
              "30-year projected earnings curve across education levels",
              "Bookmark, track, and manage applications end-to-end",
              `${userCount}+ students already on EdPath`,
            ].map((t) => (
              <li key={t} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="text-sm">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-10 text-center sm:p-16">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready to see what you qualify for?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Takes under three minutes. Free. No paperwork to upload.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/signup">Create your profile</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/schemes">Browse schemes</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="font-mono text-2xl font-semibold tracking-tight sm:text-3xl">{value}</div>
      <div className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
      <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}
