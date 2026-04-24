"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, X } from "lucide-react";
import { useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ALL = "__ALL__";

export function SchemesFilter({ states }: { states: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const usp = new URLSearchParams(params.toString());
      if (!value || value === ALL) usp.delete(key);
      else usp.set(key, value);
      router.push(`${pathname}?${usp.toString()}`);
    },
    [params, pathname, router],
  );

  const activeCount = ["q", "type", "provider", "state", "level", "category"].filter((k) =>
    params.get(k),
  ).length;

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="grid gap-3 md:grid-cols-[1fr_repeat(5,10rem)_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search schemes"
            defaultValue={params.get("q") ?? ""}
            onChange={(e) => setParam("q", e.target.value)}
          />
        </div>

        <Select value={params.get("type") ?? ALL} onValueChange={(v) => setParam("type", v)}>
          <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All types</SelectItem>
            <SelectItem value="SCHOLARSHIP">Scholarship</SelectItem>
            <SelectItem value="SKILL_PROGRAM">Skill program</SelectItem>
            <SelectItem value="LOAN">Loan</SelectItem>
            <SelectItem value="FELLOWSHIP">Fellowship</SelectItem>
          </SelectContent>
        </Select>

        <Select value={params.get("provider") ?? ALL} onValueChange={(v) => setParam("provider", v)}>
          <SelectTrigger><SelectValue placeholder="Provider" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All providers</SelectItem>
            <SelectItem value="CENTRAL">Central</SelectItem>
            <SelectItem value="STATE">State</SelectItem>
            <SelectItem value="PRIVATE">Private</SelectItem>
          </SelectContent>
        </Select>

        <Select value={params.get("category") ?? ALL} onValueChange={(v) => setParam("category", v)}>
          <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All categories</SelectItem>
            <SelectItem value="GENERAL">General</SelectItem>
            <SelectItem value="OBC">OBC</SelectItem>
            <SelectItem value="SC">SC</SelectItem>
            <SelectItem value="ST">ST</SelectItem>
            <SelectItem value="EWS">EWS</SelectItem>
          </SelectContent>
        </Select>

        <Select value={params.get("state") ?? ALL} onValueChange={(v) => setParam("state", v)}>
          <SelectTrigger><SelectValue placeholder="State" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All states</SelectItem>
            {states.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={params.get("level") ?? ALL} onValueChange={(v) => setParam("level", v)}>
          <SelectTrigger><SelectValue placeholder="Level" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All levels</SelectItem>
            <SelectItem value="CLASS_10">Class 10</SelectItem>
            <SelectItem value="CLASS_12">Class 12</SelectItem>
            <SelectItem value="UG">UG</SelectItem>
            <SelectItem value="PG">PG</SelectItem>
            <SelectItem value="PHD">PhD</SelectItem>
          </SelectContent>
        </Select>

        {activeCount > 0 && (
          <Button variant="ghost" size="sm" onClick={() => router.push(pathname)}>
            <X className="h-3.5 w-3.5" /> Clear
          </Button>
        )}
      </div>
    </div>
  );
}
