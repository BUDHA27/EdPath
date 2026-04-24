import type { EducationLevel } from "@prisma/client";

/**
 * Average starting monthly wages and annual real growth rates by highest
 * education level, approximated from PLFS 2022–23 and Mincer equation
 * literature on returns-to-education in India. Values are indicative; real
 * wages vary by state, field, and sector.
 */
export const wageData: Record<EducationLevel, { avgMonthly: number; growthRate: number }> = {
  CLASS_10: { avgMonthly: 12000, growthRate: 0.04 },
  CLASS_12: { avgMonthly: 18000, growthRate: 0.05 },
  UG: { avgMonthly: 32000, growthRate: 0.07 },
  PG: { avgMonthly: 55000, growthRate: 0.08 },
  PHD: { avgMonthly: 85000, growthRate: 0.09 },
};

export const educationLevelLabels: Record<EducationLevel, string> = {
  CLASS_10: "Class 10",
  CLASS_12: "Class 12",
  UG: "Undergraduate",
  PG: "Postgraduate",
  PHD: "PhD",
};

const YEARS = 30;

export type TrajectoryPoint = {
  year: number;
  current: number;
  enhanced: number;
};

/**
 * Projects 30-year cumulative earnings at two education levels, compounding
 * the starting annual wage by the level-specific growth rate each year.
 * Returns a point-per-year series plus summary totals.
 */
export function projectTrajectory(
  current: EducationLevel,
  enhanced: EducationLevel,
): {
  points: TrajectoryPoint[];
  currentTotal: number;
  enhancedTotal: number;
  delta: number;
  upliftPct: number;
} {
  const c = wageData[current];
  const e = wageData[enhanced];

  const points: TrajectoryPoint[] = [];
  let currentAnnual = c.avgMonthly * 12;
  let enhancedAnnual = e.avgMonthly * 12;
  let currentSum = 0;
  let enhancedSum = 0;

  for (let year = 1; year <= YEARS; year++) {
    currentSum += currentAnnual;
    enhancedSum += enhancedAnnual;
    points.push({
      year,
      current: Math.round(currentSum),
      enhanced: Math.round(enhancedSum),
    });
    currentAnnual *= 1 + c.growthRate;
    enhancedAnnual *= 1 + e.growthRate;
  }

  const delta = enhancedSum - currentSum;
  const upliftPct = currentSum > 0 ? (delta / currentSum) * 100 : 0;

  return {
    points,
    currentTotal: Math.round(currentSum),
    enhancedTotal: Math.round(enhancedSum),
    delta: Math.round(delta),
    upliftPct: Math.round(upliftPct * 10) / 10,
  };
}

/** Short-hand: rupees → lakhs, rounded to 1 dp. */
export function toLakhs(rupees: number): number {
  return Math.round((rupees / 100_000) * 10) / 10;
}
