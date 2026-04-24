"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Application, Scheme, AppStatus } from "@prisma/client";
import { Building2, MoreVertical } from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

type AppWithScheme = Application & { scheme: Scheme };

const COLUMNS: { id: AppStatus; label: string; color: string }[] = [
  { id: "PLANNING", label: "Planning", color: "text-slate-500" },
  { id: "IN_PROGRESS", label: "In Progress", color: "text-blue-500" },
  { id: "SUBMITTED", label: "Submitted", color: "text-primary" },
  { id: "APPROVED", label: "Approved", color: "text-emerald-500" },
  { id: "REJECTED", label: "Rejected", color: "text-destructive" },
];

export function ApplicationsBoard({ applications }: { applications: AppWithScheme[] }) {
  const router = useRouter();
  const [local, setLocal] = useState(applications);
  const [, start] = useTransition();

  const grouped = COLUMNS.map((c) => ({
    ...c,
    items: local.filter((a) => a.status === c.id),
  }));

  function update(id: string, status: AppStatus) {
    const app = local.find((a) => a.id === id);
    if (!app) return;
    setLocal((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    start(async () => {
      await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schemeId: app.schemeId, status }),
      });
      router.refresh();
    });
  }

  async function remove(id: string) {
    const app = local.find((a) => a.id === id);
    if (!app) return;
    setLocal((prev) => prev.filter((a) => a.id !== id));
    await fetch("/api/applications", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schemeId: app.schemeId }),
    });
    router.refresh();
  }

  return (
    <div className="-mx-2 flex gap-4 overflow-x-auto px-2 pb-4">
      {grouped.map((col) => (
        <div key={col.id} className="min-w-[18rem] flex-1">
          <div className="mb-3 flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className={cn("h-2 w-2 rounded-full bg-current", col.color)} />
              <h3 className="text-sm font-semibold">{col.label}</h3>
              <span className="font-mono text-xs text-muted-foreground">{col.items.length}</span>
            </div>
          </div>
          <div className="space-y-2">
            {col.items.length === 0 && (
              <div className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                No applications
              </div>
            )}
            {col.items.map((a) => (
              <Card key={a.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/schemes/${a.scheme.slug}`}
                    className="line-clamp-2 text-sm font-medium hover:text-primary"
                  >
                    {a.scheme.name}
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0">
                        <MoreVertical className="h-3.5 w-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/schemes/${a.scheme.slug}`}>Open scheme</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => remove(a.id)}>Remove</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Building2 className="h-3 w-3 shrink-0" />
                  <span className="line-clamp-1">{a.scheme.providerName}</span>
                </div>
                <div className="mt-3">
                  <Select value={a.status} onValueChange={(v) => update(a.id, v as AppStatus)}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COLUMNS.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {a.scheme.deadline && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px]">
                      Due {formatDate(a.scheme.deadline)}
                    </Badge>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

