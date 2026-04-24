/**
 * Zod schemas shared between client forms and server API routes.
 * Kept co-located so validation is identical on both sides.
 *
 * Note: we avoid `.default()` here because it makes the input type optional
 * (Zod 4 semantics), which conflicts with React Hook Form's resolver types.
 * Instead, defaults are provided by the form's `defaultValues`.
 */
import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().min(2, "Enter your name").max(80),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Minimum 6 characters").max(100),
});
export type SignupInput = z.infer<typeof signupSchema>;

export const profileSchema = z.object({
  dob: z.string().optional().nullable(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  state: z.string().min(1, "Select a state"),
  district: z.string().optional().nullable(),
  category: z.enum(["GENERAL", "OBC", "SC", "ST", "EWS"]),
  religion: z.string().optional().nullable(),
  disability: z.boolean(),
  minority: z.boolean(),
  educationLevel: z.enum(["CLASS_10", "CLASS_12", "UG", "PG", "PHD"]),
  stream: z.string().optional().nullable(),
  lastPercentage: z.number().min(0).max(100).optional().nullable(),
  annualIncome: z.number().int().min(0).max(100_000_000),
  parentOccupation: z.string().optional().nullable(),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const schemeSchema = z.object({
  slug: z.string().optional(),
  name: z.string().min(1),
  type: z.enum(["SCHOLARSHIP", "SKILL_PROGRAM", "LOAN", "FELLOWSHIP"]),
  provider: z.enum(["CENTRAL", "STATE", "PRIVATE"]),
  providerName: z.string().min(1),
  state: z.string().optional().nullable(),
  description: z.string().min(10),
  benefits: z.string().min(5),
  benefitAmount: z.number().int().min(0).optional().nullable(),
  minIncome: z.number().int().min(0).optional().nullable(),
  maxIncome: z.number().int().min(0).optional().nullable(),
  categories: z.string().min(1),
  educationLevels: z.string().min(1),
  genders: z.string().min(1),
  disabilityRequired: z.boolean(),
  minorityRequired: z.boolean(),
  documentsRequired: z.string().min(2),
  applicationUrl: z.string().url(),
  deadline: z.string().optional().nullable(),
  isActive: z.boolean(),
});
export type SchemeInput = z.infer<typeof schemeSchema>;

export const applicationSchema = z.object({
  schemeId: z.string().min(1),
  status: z.enum(["PLANNING", "IN_PROGRESS", "SUBMITTED", "APPROVED", "REJECTED"]),
  notes: z.string().optional().nullable(),
});
export type ApplicationInput = z.infer<typeof applicationSchema>;

export const impactSchema = z.object({
  current: z.enum(["CLASS_10", "CLASS_12", "UG", "PG", "PHD"]),
  target: z.enum(["CLASS_10", "CLASS_12", "UG", "PG", "PHD"]),
});
export type ImpactInput = z.infer<typeof impactSchema>;
