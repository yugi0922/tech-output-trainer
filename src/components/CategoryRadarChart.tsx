"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { CategoryStat } from "@/lib/srs";

interface CategoryRadarChartProps {
  stats: CategoryStat[];
  theme: "dark" | "light";
}

export function CategoryRadarChart({ stats, theme }: CategoryRadarChartProps) {
  const isDark = theme === "dark";
  const data = stats.map((s) => ({
    subject: s.categoryName,
    mastery: s.averageMastery,
    fullMark: 100,
  }));

  if (data.length < 3) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4 text-sm text-[var(--text-muted)]">
        カテゴリが3つ以上あるとレーダーチャートが表示されます
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke={isDark ? "#2d3748" : "#cbd5e1"} />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: isDark ? "#d1d5db" : "#334155", fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: isDark ? "#6b7280" : "#64748b", fontSize: 10 }}
            tickCount={5}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? "#121721" : "#ffffff",
              borderColor: isDark ? "#334155" : "#e2e8f0",
              borderRadius: "0.75rem",
              color: isDark ? "#f3f4f6" : "#0f172a",
              fontSize: "12px",
            }}
            formatter={(value: number) => [`${value}%`, "習熟度"]}
          />
          <Radar
            name="習熟度"
            dataKey="mastery"
            stroke="#f7931e"
            fill="#f7931e"
            fillOpacity={isDark ? 0.32 : 0.24}
            strokeWidth={2.2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
