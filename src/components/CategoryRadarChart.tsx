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
}

export function CategoryRadarChart({ stats }: CategoryRadarChartProps) {
  const data = stats.map((s) => ({
    subject: s.categoryName,
    mastery: s.averageMastery,
    fullMark: 100,
  }));

  if (data.length < 3) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-sm text-slate-400">
        カテゴリが3つ以上あるとレーダーチャートが表示されます
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: "#cbd5e1", fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: "#64748b", fontSize: 10 }}
            tickCount={5}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f172a",
              borderColor: "#334155",
              borderRadius: "0.75rem",
              color: "#f8fafc",
              fontSize: "12px",
            }}
            formatter={(value: number) => [`${value}%`, "習熟度"]}
          />
          <Radar
            name="習熟度"
            dataKey="mastery"
            stroke="#818cf8"
            fill="#6366f1"
            fillOpacity={0.35}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
