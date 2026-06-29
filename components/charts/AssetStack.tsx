"use client";

// 자산그룹별 등급 구성 (원본 cAsset, 누적 막대). 전체 DATA 기준.
import { Bar } from "react-chartjs-2";
import { COL, chartColors, pickHandlers } from "./chartSetup";
import { useTheme } from "@/context/ThemeContext";
import type { RiskRow } from "@/lib/types";

export default function AssetStack({
  data,
  onPick,
}: {
  data: RiskRow[];
  onPick?: (assetGroup: string) => void;
}) {
  const { AX, GR } = chartColors(useTheme().theme === "dark");
  const ag = Array.from(new Set(data.map((x) => x.assetGroup).filter(Boolean)));
  const ds = ["높음", "보통", "낮음"].map((g) => ({
    label: g,
    backgroundColor: COL[g],
    data: ag.map((a) => data.filter((x) => x.assetGroup === a && x.grade === g).length),
  }));

  return (
    <Bar
      data={{ labels: ag, datasets: ds }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: AX, font: { size: 10 } } } },
        ...pickHandlers(ag, onPick),
        scales: {
          x: { stacked: true, ticks: { color: AX, font: { size: 9 } }, grid: { color: GR } },
          y: {
            stacked: true,
            beginAtZero: true,
            ticks: { color: AX, font: { size: 10 } },
            grid: { color: GR },
          },
        },
      }}
    />
  );
}
