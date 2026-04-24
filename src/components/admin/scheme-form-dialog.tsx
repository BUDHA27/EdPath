"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import type { Scheme } from "@prisma/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { schemeSchema, type SchemeInput } from "@/lib/schemas";
import { slugify } from "@/lib/utils";

export function SchemeFormDialog({
  initial,
  children,
}: {
  initial?: Scheme;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEdit = !!initial;

  const defaultValues: Partial<SchemeInput> = initial
    ? {
        slug: initial.slug,
        name: initial.name,
        type: initial.type,
        provider: initial.provider,
        providerName: initial.providerName,
        state: initial.state ?? "",
        description: initial.description,
        benefits: initial.benefits,
        benefitAmount: initial.benefitAmount ?? undefined,
        minIncome: initial.minIncome ?? undefined,
        maxIncome: initial.maxIncome ?? undefined,
        categories: initial.categories,
        educationLevels: initial.educationLevels,
        genders: initial.genders,
        disabilityRequired: initial.disabilityRequired,
        minorityRequired: initial.minorityRequired,
        documentsRequired: initial.documentsRequired,
        applicationUrl: initial.applicationUrl,
        deadline: initial.deadline ? initial.deadline.toISOString().slice(0, 10) : "",
        isActive: initial.isActive,
      }
    : {
        type: "SCHOLARSHIP",
        provider: "CENTRAL",
        categories: "ALL",
        educationLevels: "ALL",
        genders: "ALL",
        disabilityRequired: false,
        minorityRequired: false,
        documentsRequired: "[]",
        isActive: true,
      };

  const form = useForm<SchemeInput>({
    resolver: zodResolver(schemeSchema),
    defaultValues,
  });
  const { register, handleSubmit, formState, setValue, watch } = form;

  async function onSubmit(values: SchemeInput) {
    setLoading(true);
    setError(null);
    const slug = values.slug || slugify(values.name);
    const payload = { ...values, slug };
    const res = isEdit
      ? await fetch(`/api/schemes/${initial!.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/schemes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
    setLoading(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Save failed");
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit scheme" : "New scheme"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update scheme details. Changes are visible to students immediately."
              : "Add a new scholarship, skill program, loan, or fellowship to the catalogue."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Name" error={formState.errors.name?.message}>
              <Input {...register("name")} />
            </FormField>
            <FormField label="Slug (optional)">
              <Input {...register("slug")} placeholder="auto-generated" />
            </FormField>
            <FormField label="Type">
              <Select value={watch("type")} onValueChange={(v) => setValue("type", v as "SCHOLARSHIP")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="SCHOLARSHIP">Scholarship</SelectItem>
                  <SelectItem value="SKILL_PROGRAM">Skill program</SelectItem>
                  <SelectItem value="LOAN">Loan</SelectItem>
                  <SelectItem value="FELLOWSHIP">Fellowship</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Provider">
              <Select value={watch("provider")} onValueChange={(v) => setValue("provider", v as "CENTRAL")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="CENTRAL">Central</SelectItem>
                  <SelectItem value="STATE">State</SelectItem>
                  <SelectItem value="PRIVATE">Private</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Provider name">
              <Input {...register("providerName")} />
            </FormField>
            <FormField label="State (if state scheme)">
              <Input {...register("state")} placeholder="Pan-India if blank" />
            </FormField>
          </div>

          <FormField label="Description" error={formState.errors.description?.message}>
            <Textarea rows={3} {...register("description")} />
          </FormField>
          <FormField label="Benefits" error={formState.errors.benefits?.message}>
            <Textarea rows={2} {...register("benefits")} />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Benefit amount (₹)">
              <Input type="number" {...register("benefitAmount", { valueAsNumber: true })} />
            </FormField>
            <FormField label="Min income">
              <Input type="number" {...register("minIncome", { valueAsNumber: true })} />
            </FormField>
            <FormField label="Max income">
              <Input type="number" {...register("maxIncome", { valueAsNumber: true })} />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Categories" hint="Comma-separated or ALL">
              <Input {...register("categories")} />
            </FormField>
            <FormField label="Education levels" hint="Comma-separated or ALL">
              <Input {...register("educationLevels")} />
            </FormField>
            <FormField label="Genders" hint="Comma-separated or ALL">
              <Input {...register("genders")} />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Application URL" error={formState.errors.applicationUrl?.message}>
              <Input {...register("applicationUrl")} placeholder="https://..." />
            </FormField>
            <FormField label="Deadline">
              <Input type="date" {...register("deadline")} />
            </FormField>
          </div>

          <FormField label="Documents required (JSON array)" hint='e.g. ["Aadhaar","Income certificate"]'>
            <Textarea rows={2} {...register("documentsRequired")} />
          </FormField>

          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-xs text-destructive">{error}</div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "Save changes" : "Create scheme"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FormField({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint && !error && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
