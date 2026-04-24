"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { TrajectoryPoint } from "@/lib/impact";

export function ImpactChart({
  points,
  currentLabel,
  targetLabel,
}: {
  points: TrajectoryPoint[];
  currentLabel: string;
  targetLabel: string;
}) {
  const data = points.map((p) => ({
    year: p.year,
    current: Math.round(p.current / 100_000),
    enhanced: Math.round(p.enhanced / 100_000),
  }));

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="year"
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickFormatter={(y) => `Y${y}`}
          />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickFormatter={(v) => `₹${v}L`}
          />
          <Tooltip
            contentStyle={{
              background: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "0.5rem",
              fontSize: "12px",
            }}
            formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")} L`, ""]}
            labelFormatter={(y) => `Year ${y}`}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Line
            type="monotone"
            dataKey="current"
            name={currentLabel}
            stroke="var(--muted-foreground)"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="enhanced"
            name={targetLabel}
            stroke="var(--primary)"
            strokeWidth={2.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
