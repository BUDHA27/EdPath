"use client";

import { useMemo, useState } from "react";
import { TrendingUp, ArrowUpRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { educationLevelLabels, projectTrajectory, toLakhs } from "@/lib/impact";
import type { EducationLevel } from "@prisma/client";
import { ImpactChart } from "@/components/charts/impact-chart";

const LEVELS: EducationLevel[] = ["CLASS_10", "CLASS_12", "UG", "PG", "PHD"];

const STREAMS = ["Engineering", "Medical", "Commerce", "Arts", "Science", "Design", "Law"];

export function ImpactCalculator({ defaultCurrent }: { defaultCurrent: EducationLevel }) {
  const [current, setCurrent] = useState<EducationLevel>(defaultCurrent);
  const [target, setTarget] = useState<EducationLevel>(() => {
    const idx = LEVELS.indexOf(defaultCurrent);
    return LEVELS[Math.min(idx + 1, LEVELS.length - 1)];
  });
  const [state, setState] = useState("All India");
  const [stream, setStream] = useState("Engineering");

  const result = useMemo(() => projectTrajectory(current, target), [current, target]);

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
      {/* Controls */}
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-base">Your projection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Current education level</Label>
            <Select value={current} onValueChange={(v) => setCurrent(v as EducationLevel)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {LEVELS.map((l) => (
                  <SelectItem key={l} value={l}>{educationLevelLabels[l]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Target education level</Label>
            <Select value={target} onValueChange={(v) => setTarget(v as EducationLevel)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {LEVELS.map((l) => (
                  <SelectItem key={l} value={l}>{educationLevelLabels[l]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Field of study</Label>
            <Select value={stream} onValueChange={setStream}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {STREAMS.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>State</Label>
            <Select value={state} onValueChange={setState}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All India">All India</SelectItem>
                <SelectItem value="Delhi">Delhi</SelectItem>
                <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                <SelectItem value="Karnataka">Karnataka</SelectItem>
                <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                <SelectItem value="Bihar">Bihar</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <ResultCard
            label="Current trajectory"
            value={`₹${toLakhs(result.currentTotal)} L`}
            sub="30-year cumulative"
          />
          <ResultCard
            label="Enhanced trajectory"
            value={`₹${toLakhs(result.enhancedTotal)} L`}
            sub={`at ${educationLevelLabels[target]}`}
            primary
          />
          <ResultCard
            label="Income uplift"
            value={`+₹${toLakhs(result.delta)} L`}
            sub={`${result.upliftPct}% more over career`}
            success
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">30-year earnings curve</CardTitle>
          </CardHeader>
          <CardContent>
            <ImpactChart
              points={result.points}
              currentLabel={educationLevelLabels[current]}
              targetLabel={educationLevelLabels[target]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-start gap-3 p-5">
            <div className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-1 text-sm font-medium">
                Insight <ArrowUpRight className="h-3 w-3" />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Completing{" "}
                <strong className="text-foreground">{educationLevelLabels[target]}</strong> instead
                of <strong className="text-foreground">{educationLevelLabels[current]}</strong>{" "}
                adds approximately{" "}
                <strong className="font-mono text-foreground">₹{toLakhs(result.delta)} lakhs</strong>{" "}
                to your 30-year lifetime earnings.
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                Based on PLFS 2022–23 starting wages and Mincer-equation estimates for returns to
                schooling. Figures vary by state, field, and sector.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ResultCard({
  label,
  value,
  sub,
  primary,
  success,
}: {
  label: string;
  value: string;
  sub: string;
  primary?: boolean;
  success?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
        <div
          className={
            "mt-1.5 font-mono text-2xl font-semibold tabular-nums " +
            (primary ? "text-primary " : "") +
            (success ? "text-emerald-600 dark:text-emerald-400" : "")
          }
        >
          {value}
        </div>
        <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
      </CardContent>
    </Card>
  );
}
