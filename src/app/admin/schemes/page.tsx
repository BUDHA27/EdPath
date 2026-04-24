import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminSchemeRow } from "@/components/admin/admin-scheme-row";
import { SchemeFormDialog } from "@/components/admin/scheme-form-dialog";
import { formatDate, formatINR } from "@/lib/utils";

export const metadata = { title: "Manage schemes · Admin" };

export default async function AdminSchemesPage() {
  const schemes = await prisma.scheme.findMany({
    orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Admin
        </Link>
      </div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Schemes</h1>
          <p className="mt-1 text-muted-foreground">
            {schemes.length} total · create, edit, toggle active, delete.
          </p>
        </div>
        <SchemeFormDialog>
          <Button>
            <Plus className="h-4 w-4" /> New scheme
          </Button>
        </SchemeFormDialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            <div className="hidden grid-cols-[1fr_10rem_10rem_8rem_8rem] gap-4 px-5 py-3 text-xs uppercase tracking-wide text-muted-foreground md:grid">
              <div>Scheme</div>
              <div>Provider</div>
              <div>Benefit</div>
              <div>Deadline</div>
              <div className="text-right">Status</div>
            </div>
            {schemes.map((s) => (
              <AdminSchemeRow
                key={s.id}
                scheme={{
                  ...s,
                  createdAtLabel: formatDate(s.createdAt),
                  deadlineLabel: s.deadline ? formatDate(s.deadline) : "—",
                  benefitLabel: formatINR(s.benefitAmount),
                }}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
