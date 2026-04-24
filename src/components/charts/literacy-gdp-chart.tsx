"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";

// Approximate adult literacy rate (%) vs GDP per capita (USD, PPP) for a
// cross-section of countries. Data points are illustrative, aggregated from
// World Bank / UNESCO figures. India is highlighted.
const DATA = [
  { country: "India", literacy: 77, gdp: 9800, highlight: true },
  { country: "China", literacy: 97, gdp: 23000 },
  { country: "Bangladesh", literacy: 75, gdp: 7300 },
  { country: "Pakistan", literacy: 58, gdp: 6400 },
  { country: "Sri Lanka", literacy: 92, gdp: 15100 },
  { country: "Nepal", literacy: 71, gdp: 4800 },
  { country: "Vietnam", literacy: 95, gdp: 13400 },
  { country: "Thailand", literacy: 94, gdp: 21200 },
  { country: "Indonesia", literacy: 96, gdp: 14600 },
  { country: "Philippines", literacy: 97, gdp: 10100 },
  { country: "Malaysia", literacy: 95, gdp: 32800 },
  { country: "Brazil", literacy: 94, gdp: 17800 },
  { country: "South Africa", literacy: 95, gdp: 15600 },
  { country: "Mexico", literacy: 95, gdp: 22200 },
  { country: "Turkey", literacy: 97, gdp: 36700 },
  { country: "South Korea", literacy: 99, gdp: 53000 },
  { country: "Japan", literacy: 99, gdp: 49000 },
  { country: "Germany", literacy: 99, gdp: 63200 },
  { country: "Ethiopia", literacy: 52, gdp: 2800 },
  { country: "Kenya", literacy: 83, gdp: 6100 },
];

export function LiteracyGdpChart() {
  return (
    <div className="h-[360px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 30, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            type="number"
            dataKey="literacy"
            name="Literacy"
            unit="%"
            domain={[50, 100]}
            stroke="var(--muted-foreground)"
            fontSize={12}
            label={{
              value: "Adult literacy rate (%)",
              position: "insideBottom",
              offset: -15,
              fontSize: 12,
              fill: "var(--muted-foreground)",
            }}
          />
          <YAxis
            type="number"
            dataKey="gdp"
            name="GDP per capita"
            unit="$"
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          />
          <ZAxis type="category" dataKey="country" />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            contentStyle={{
              background: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: "0.5rem",
              fontSize: "12px",
            }}
            formatter={(v, k) =>
              k === "gdp"
                ? [`$${Number(v).toLocaleString()}`, "GDP per capita"]
                : [`${v}%`, "Literacy"]
            }
          />
          <Scatter data={DATA.filter((d) => !d.highlight)} fill="var(--muted-foreground)" />
          <Scatter data={DATA.filter((d) => d.highlight)} fill="var(--primary)">
            <LabelList
              dataKey="country"
              position="top"
              fontSize={11}
              fill="var(--primary)"
            />
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
