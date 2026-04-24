"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { profileSchema, type ProfileInput } from "@/lib/schemas";
import { INDIAN_STATES, RELIGIONS, STREAMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const steps = [
  { label: "Personal", fields: ["dob", "gender", "state", "district"] as const },
  { label: "Social", fields: ["category", "religion", "disability", "minority"] as const },
  { label: "Academic", fields: ["educationLevel", "stream", "lastPercentage"] as const },
  { label: "Financial", fields: ["annualIncome", "parentOccupation"] as const },
];

export function OnboardingForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      gender: "MALE",
      state: "",
      category: "GENERAL",
      disability: false,
      minority: false,
      educationLevel: "CLASS_12",
      annualIncome: 0,
    },
  });
  const { register, handleSubmit, formState, watch, setValue, trigger } = form;

  async function next() {
    const ok = await trigger(steps[step].fields);
    if (ok) setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  async function onSubmit(values: ProfileInput) {
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSubmitting(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Something went wrong.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="p-6">
        {/* Step indicator */}
        <ol className="mb-8 flex items-center gap-3" aria-label="Onboarding progress">
          {steps.map((s, i) => (
            <li key={s.label} className="flex flex-1 items-center gap-3">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border text-xs font-medium",
                  i < step && "border-primary bg-primary text-primary-foreground",
                  i === step && "border-primary bg-primary/10 text-primary",
                  i > step && "border-border text-muted-foreground",
                )}
              >
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span
                className={cn(
                  "hidden text-xs sm:inline",
                  i <= step ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {s.label}
              </span>
              {i < steps.length - 1 && <div className="mx-2 h-px flex-1 bg-border" />}
            </li>
          ))}
        </ol>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {step === 0 && (
            <>
              <Field label="Date of birth" error={formState.errors.dob?.message}>
                <Input type="date" {...register("dob")} />
              </Field>
              <Field label="Gender" error={formState.errors.gender?.message}>
                <Select value={watch("gender")} onValueChange={(v) => setValue("gender", v as "MALE")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="State" error={formState.errors.state?.message}>
                <Select value={watch("state")} onValueChange={(v) => setValue("state", v)}>
                  <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
                  <SelectContent>
                    {INDIAN_STATES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="District (optional)">
                <Input {...register("district")} placeholder="e.g. Pune" />
              </Field>
            </>
          )}

          {step === 1 && (
            <>
              <Field label="Social category" error={formState.errors.category?.message}>
                <Select value={watch("category")} onValueChange={(v) => setValue("category", v as "OBC")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GENERAL">General</SelectItem>
                    <SelectItem value="OBC">OBC</SelectItem>
                    <SelectItem value="SC">SC</SelectItem>
                    <SelectItem value="ST">ST</SelectItem>
                    <SelectItem value="EWS">EWS</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Religion (optional)">
                <Select value={watch("religion") ?? ""} onValueChange={(v) => setValue("religion", v)}>
                  <SelectTrigger><SelectValue placeholder="Select religion" /></SelectTrigger>
                  <SelectContent>
                    {RELIGIONS.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <div className="flex items-center gap-3 rounded-md border border-border p-3">
                <Checkbox
                  id="disability"
                  checked={watch("disability")}
                  onCheckedChange={(c) => setValue("disability", !!c)}
                />
                <Label htmlFor="disability" className="cursor-pointer">
                  I have a recognized disability (≥40%)
                </Label>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border p-3">
                <Checkbox
                  id="minority"
                  checked={watch("minority")}
                  onCheckedChange={(c) => setValue("minority", !!c)}
                />
                <Label htmlFor="minority" className="cursor-pointer">
                  I belong to a notified minority community
                </Label>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <Field label="Current education level" error={formState.errors.educationLevel?.message}>
                <Select
                  value={watch("educationLevel")}
                  onValueChange={(v) => setValue("educationLevel", v as "UG")}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CLASS_10">Class 10</SelectItem>
                    <SelectItem value="CLASS_12">Class 12</SelectItem>
                    <SelectItem value="UG">Undergraduate</SelectItem>
                    <SelectItem value="PG">Postgraduate</SelectItem>
                    <SelectItem value="PHD">PhD</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Stream (optional)">
                <Select value={watch("stream") ?? ""} onValueChange={(v) => setValue("stream", v)}>
                  <SelectTrigger><SelectValue placeholder="Select stream" /></SelectTrigger>
                  <SelectContent>
                    {STREAMS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Last exam percentage" error={formState.errors.lastPercentage?.message}>
                <Input
                  type="number"
                  step="0.01"
                  min={0}
                  max={100}
                  {...register("lastPercentage", { valueAsNumber: true })}
                  placeholder="e.g. 78.5"
                />
              </Field>
            </>
          )}

          {step === 3 && (
            <>
              <Field label="Annual family income (₹)" error={formState.errors.annualIncome?.message}>
                <Input
                  type="number"
                  min={0}
                  {...register("annualIncome", { valueAsNumber: true })}
                  placeholder="e.g. 240000"
                />
              </Field>
              <Field label="Parent / guardian occupation (optional)">
                <Input {...register("parentOccupation")} placeholder="e.g. Teacher" />
              </Field>
              {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-xs text-destructive">{error}</div>
              )}
            </>
          )}

          <div className="flex items-center justify-between pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            {step < steps.length - 1 ? (
              <Button type="button" onClick={next}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Finish setup
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
