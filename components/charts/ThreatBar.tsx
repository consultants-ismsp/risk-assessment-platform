"use client";

// 위협코드별 위험 건수 상위 12 (원본 cThreat). 필터된 rows 기준.
import { Bar } from "react-chartjs-2";
import { chartColors, pickHandlers } from "./chartSetup";
import { useTheme } from "@/context/ThemeContext";
import { THREATS } from "@/lib/data/threats";
import type { RiskRow } from "@/lib/types";

export default function ThreatBar({
  rows,
  onPick,
}: {
  rows: RiskRow[];
  onPick?: (threatCode: string) => void;
}) {
  const { AX, GR, bar } = chartColors(useTheme().theme === "dark");
  const tcs = Array.from(new Set(rows.map((x) => x.threatCode).filter(Boolean)));
  const tcnt = tcs
    .map((t) => ({ t, n: rows.filter((x) => x.threatCode === t).length }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 12);
  const labels = tcnt.map((x) => x.t);

  return (
    <Bar
      data={{
        labels,
        datasets: [{ data: tcnt.map((x) => x.n), backgroundColor: bar }],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { afterLabel: (c) => THREATS[c.label]?.name || "" } },
        },
        ...pickHandlers(labels, onPick),
        scales: {
          x: { ticks: { color: AX, font: { size: 10 } }, grid: { color: GR } },
          y: { ticks: { color: AX, font: { size: 10 } }, grid: { color: GR }, beginAtZero: true },
        },
      }}
    />
  );
}
