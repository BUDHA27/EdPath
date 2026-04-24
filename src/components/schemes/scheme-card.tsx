import Link from "next/link";
import { Building2, Calendar, IndianRupee } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Scheme } from "@prisma/client";
import { daysUntil, formatDate, formatINR } from "@/lib/utils";
import { cn } from "@/lib/utils";

const typeLabels = {
  SCHOLARSHIP: "Scholarship",
  SKILL_PROGRAM: "Skill program",
  LOAN: "Loan",
  FELLOWSHIP: "Fellowship",
} as const;

const providerLabels = {
  CENTRAL: "Central Govt.",
  STATE: "State Govt.",
  PRIVATE: "Private",
} as const;

export function SchemeCard({
  scheme,
  matchScore,
}: {
  scheme: Scheme;
  matchScore?: number;
}) {
  const days = daysUntil(scheme.deadline ?? undefined);

  return (
    <Link href={`/schemes/${scheme.slug}`} className="group block h-full">
      <Card className="h-full transition-colors group-hover:border-primary/40">
        <CardContent className="flex h-full flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">{typeLabels[scheme.type]}</Badge>
              <Badge variant="outline">{providerLabels[scheme.provider]}</Badge>
            </div>
            {matchScore !== undefined && (
              <div
                className={cn(
                  "font-mono text-xs font-semibold tabular-nums",
                  matchScore >= 85 && "text-emerald-600 dark:text-emerald-400",
                  matchScore >= 70 && matchScore < 85 && "text-primary",
                  matchScore < 70 && "text-amber-600 dark:text-amber-400",
                )}
              >
                {matchScore}% match
              </div>
            )}
          </div>

          <div>
            <h3 className="line-clamp-2 text-base font-semibold tracking-tight group-hover:text-primary">
              {scheme.name}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
              {scheme.description}
            </p>
          </div>

          <div className="mt-auto space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{scheme.providerName}</span>
            </div>
            {scheme.benefitAmount != null && (
              <div className="flex items-center gap-1.5">
                <IndianRupee className="h-3.5 w-3.5 shrink-0" />
                <span className="font-mono">{formatINR(scheme.benefitAmount)}</span>
                <span>in benefits</span>
              </div>
            )}
            {scheme.deadline && (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {formatDate(scheme.deadline)}
                  {days !== null && days >= 0 && (
                    <span className="ml-1.5 text-foreground/70">· {days}d left</span>
                  )}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
