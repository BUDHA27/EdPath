import type { Scheme, StudentProfile } from "@prisma/client";

/**
 * Weighted eligibility scoring for a student profile against a scheme.
 *
 * Weights:
 *   30 — income eligibility
 *   25 — social category
 *   15 — state of residence
 *   15 — current education level
 *   10 — gender
 *    5 — special flags (disability / minority)
 *
 * Returns a 0–100 integer match percentage.
 */
export function scoreScheme(profile: StudentProfile, scheme: Scheme): number {
  let score = 0;
  let maxScore = 0;

  // Income (30%)
  maxScore += 30;
  if (!scheme.maxIncome || profile.annualIncome <= scheme.maxIncome) score += 30;

  // Category (25%)
  maxScore += 25;
  const cats = scheme.categories.split(",").map((c) => c.trim());
  if (cats.includes("ALL") || cats.includes(profile.category)) score += 25;

  // State (15%)
  maxScore += 15;
  if (!scheme.state || scheme.state === profile.state) score += 15;

  // Education level (15%)
  maxScore += 15;
  const levels = scheme.educationLevels.split(",").map((l) => l.trim());
  if (levels.includes("ALL") || levels.includes(profile.educationLevel)) score += 15;

  // Gender (10%)
  maxScore += 10;
  const genders = scheme.genders.split(",").map((g) => g.trim());
  if (genders.includes("ALL") || genders.includes(profile.gender)) score += 10;

  // Special flags (5%)
  maxScore += 5;
  if (scheme.disabilityRequired) {
    if (profile.disability) score += 5;
  } else if (scheme.minorityRequired) {
    if (profile.minority) score += 5;
  } else {
    score += 5;
  }

  return Math.round((score / maxScore) * 100);
}

export type MatchCriterion = {
  label: string;
  weight: number;
  passed: boolean;
  detail: string;
};

/** Per-criterion breakdown used by the scheme detail sidebar. */
export function explainMatch(profile: StudentProfile, scheme: Scheme): MatchCriterion[] {
  const cats = scheme.categories.split(",").map((c) => c.trim());
  const levels = scheme.educationLevels.split(",").map((l) => l.trim());
  const genders = scheme.genders.split(",").map((g) => g.trim());

  return [
    {
      label: "Income",
      weight: 30,
      passed: !scheme.maxIncome || profile.annualIncome <= scheme.maxIncome,
      detail: scheme.maxIncome
        ? `Max family income: ₹${scheme.maxIncome.toLocaleString("en-IN")}`
        : "No income limit",
    },
    {
      label: "Category",
      weight: 25,
      passed: cats.includes("ALL") || cats.includes(profile.category),
      detail: cats.includes("ALL") ? "All categories" : cats.join(", "),
    },
    {
      label: "State",
      weight: 15,
      passed: !scheme.state || scheme.state === profile.state,
      detail: scheme.state ? scheme.state : "Pan-India",
    },
    {
      label: "Education level",
      weight: 15,
      passed: levels.includes("ALL") || levels.includes(profile.educationLevel),
      detail: levels.includes("ALL") ? "All levels" : levels.join(", "),
    },
    {
      label: "Gender",
      weight: 10,
      passed: genders.includes("ALL") || genders.includes(profile.gender),
      detail: genders.includes("ALL") ? "All genders" : genders.join(", "),
    },
    {
      label: "Special",
      weight: 5,
      passed: scheme.disabilityRequired
        ? profile.disability
        : scheme.minorityRequired
          ? profile.minority
          : true,
      detail: scheme.disabilityRequired
        ? "Disability required"
        : scheme.minorityRequired
          ? "Minority required"
          : "No special requirement",
    },
  ];
}

export type RankedScheme = Scheme & { matchScore: number };

/** Returns only schemes scoring ≥ threshold, sorted descending. */
export function rankSchemes(
  profile: StudentProfile,
  schemes: Scheme[],
  threshold = 60,
): RankedScheme[] {
  return schemes
    .map((s) => ({ ...s, matchScore: scoreScheme(profile, s) }))
    .filter((s) => s.matchScore >= threshold)
    .sort((a, b) => b.matchScore - a.matchScore);
}
