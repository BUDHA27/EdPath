"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MoreVertical, Trash2, PencilLine, Eye } from "lucide-react";
import Link from "next/link";
import type { Scheme } from "@prisma/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { SchemeFormDialog } from "./scheme-form-dialog";

type Row = Scheme & {
  createdAtLabel: string;
  deadlineLabel: string;
  benefitLabel: string;
};

export function AdminSchemeRow({ scheme }: { scheme: Row }) {
  const router = useRouter();
  const [active, setActive] = useState(scheme.isActive);
  const [, start] = useTransition();

  function toggle() {
    const next = !active;
    setActive(next);
    start(async () => {
      await fetch(`/api/schemes/${scheme.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: next }),
      });
      router.refresh();
    });
  }

  async function remove() {
    if (!confirm(`Delete "${scheme.name}"? This cannot be undone.`)) return;
    await fetch(`/api/schemes/${scheme.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-3 px-5 py-4 md:grid-cols-[1fr_10rem_10rem_8rem_8rem] md:items-center md:gap-4">
      <div>
        <div className="flex items-center gap-2">
          <span className="font-medium">{scheme.name}</span>
          <Badge variant="outline" className="text-[10px]">{scheme.type.replace("_", " ")}</Badge>
        </div>
        <div className="mt-0.5 text-xs text-muted-foreground">
          Added {scheme.createdAtLabel}
        </div>
      </div>
      <div className="text-sm">
        <div>{scheme.providerName}</div>
        <div className="text-xs text-muted-foreground">{scheme.provider}</div>
      </div>
      <div className="font-mono text-sm tabular-nums">{scheme.benefitLabel}</div>
      <div className="text-sm">{scheme.deadlineLabel}</div>
      <div className="flex items-center justify-between gap-2 md:justify-end">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <Checkbox checked={active} onCheckedChange={toggle} />
          {active ? "Active" : "Inactive"}
        </label>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/schemes/${scheme.slug}`} className="flex items-center gap-2">
                <Eye className="h-3.5 w-3.5" /> View
              </Link>
            </DropdownMenuItem>
            <SchemeFormDialog initial={scheme}>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="flex items-center gap-2">
                <PencilLine className="h-3.5 w-3.5" /> Edit
              </DropdownMenuItem>
            </SchemeFormDialog>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={remove} className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
