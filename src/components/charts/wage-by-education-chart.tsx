"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { wageData, educationLevelLabels } from "@/lib/impact";
import type { EducationLevel } from "@prisma/client";

const LEVELS: EducationLevel[] = ["CLASS_10", "CLASS_12", "UG", "PG", "PHD"];

export function WageByEducationChart() {
  const data = LEVELS.map((l, i) => ({
    level: educationLevelLabels[l],
    wage: wageData[l].avgMonthly,
    isTop: i === LEVELS.length - 1,
  }));

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 10, bottom: 10, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="level"
            stroke="var(--muted-foreground)"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            contentStyle={{
              background: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "0.5rem",
              fontSize: "12px",
            }}
            formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}/mo`, "Avg. monthly wage"]}
          />
          <Bar dataKey="wage" radius={[6, 6, 0, 0]}>
            {data.map((d, i) => (
              <Cell
                key={i}
                fill={d.isTop ? "var(--primary)" : "var(--muted-foreground)"}
                fillOpacity={d.isTop ? 1 : 0.6}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
