"use client";

// 진단영역별 위험 건수 (원본 cArea, 가로 막대). 필터된 rows 기준.
import { Bar } from "react-chartjs-2";
import { chartColors, pickHandlers } from "./chartSetup";
import { useTheme } from "@/context/ThemeContext";
import type { RiskRow } from "@/lib/types";

export default function AreaBar({
  rows,
  onPick,
}: {
  rows: RiskRow[];
  onPick?: (area: string) => void;
}) {
  const { AX, GR, bar } = chartColors(useTheme().theme === "dark");
  const ar = Array.from(new Set(rows.map((x) => x.area).filter(Boolean)));

  return (
    <Bar
      data={{
        labels: ar,
        datasets: [{ data: ar.map((a) => rows.filter((x) => x.area === a).length), backgroundColor: bar }],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: "y",
        plugins: { legend: { display: false } },
        ...pickHandlers(ar, onPick),
        scales: {
          x: { ticks: { color: AX, font: { size: 10 } }, grid: { color: GR }, beginAtZero: true },
          y: { ticks: { color: AX, font: { size: 10 } }, grid: { color: GR } },
        },
      }}
    />
  );
}
