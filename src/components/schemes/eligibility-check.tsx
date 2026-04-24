import { Check, X } from "lucide-react";
import type { MatchCriterion } from "@/lib/matching";
import { cn } from "@/lib/utils";

export function EligibilityCheck({ criteria }: { criteria: MatchCriterion[] }) {
  const passed = criteria.filter((c) => c.passed).length;

  return (
    <div className="space-y-3">
      <div className="text-sm">
        <span className="font-mono font-semibold tabular-nums">{passed}</span>
        <span className="text-muted-foreground"> of {criteria.length} criteria met</span>
      </div>
      <ul className="space-y-2">
        {criteria.map((c) => (
          <li key={c.label} className="flex items-start gap-2.5 text-xs">
            <span
              className={cn(
                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                c.passed ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-destructive/15 text-destructive",
              )}
            >
              {c.passed ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
            </span>
            <div className="flex-1">
              <div className="font-medium text-foreground">{c.label}</div>
              <div className="text-muted-foreground">{c.detail}</div>
            </div>
            <span className="text-muted-foreground font-mono">{c.weight}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
