"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck, ClipboardList, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AppStatus } from "@prisma/client";

export function BookmarkButton({ schemeId, initial }: { schemeId: string; initial: boolean }) {
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();
  const router = useRouter();

  function toggle() {
    start(async () => {
      const res = await fetch("/api/bookmarks", {
        method: saved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schemeId }),
      });
      if (res.ok) {
        setSaved((v) => !v);
        router.refresh();
      }
    });
  }

  return (
    <Button
      variant={saved ? "secondary" : "outline"}
      className="w-full"
      onClick={toggle}
      disabled={pending}
    >
      {pending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : saved ? (
        <BookmarkCheck className="h-3.5 w-3.5" />
      ) : (
        <Bookmark className="h-3.5 w-3.5" />
      )}
      {saved ? "Bookmarked" : "Bookmark"}
    </Button>
  );
}

const STATUS_OPTIONS: { value: AppStatus; label: string }[] = [
  { value: "PLANNING", label: "Planning" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "SUBMITTED", label: "Submitted" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

export function ApplicationButton({
  schemeId,
  initial,
}: {
  schemeId: string;
  initial: AppStatus | null;
}) {
  const [status, setStatus] = useState<AppStatus | null>(initial);
  const [pending, start] = useTransition();
  const router = useRouter();

  function update(next: AppStatus) {
    start(async () => {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schemeId, status: next }),
      });
      if (res.ok) {
        setStatus(next);
        router.refresh();
      }
    });
  }

  if (!status) {
    return (
      <Button
        variant="outline"
        className="w-full"
        onClick={() => update("PLANNING")}
        disabled={pending}
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ClipboardList className="h-3.5 w-3.5" />}
        Mark as applied
      </Button>
    );
  }

  return (
    <Select value={status} onValueChange={(v) => update(v as AppStatus)}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUS_OPTIONS.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
