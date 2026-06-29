"use client";

// 위험등급 분포 도넛 (원본 cGrade). 전체 DATA 기준.
import { Doughnut } from "react-chartjs-2";
import { COL, chartColors, pickHandlers } from "./chartSetup";
import { useTheme } from "@/context/ThemeContext";
import type { RiskRow } from "@/lib/types";

export default function GradeDonut({
  data,
  onPick,
}: {
  data: RiskRow[];
  onPick?: (grade: string) => void;
}) {
  const { AX, seg } = chartColors(useTheme().theme === "dark");
  const gc: Record<string, number> = { 높음: 0, 보통: 0, 낮음: 0 };
  data.forEach((x) => {
    if (gc[x.grade as string] != null) gc[x.grade as string]++;
  });
  const labels = Object.keys(gc);

  return (
    <Doughnut
      data={{
        labels,
        datasets: [
          {
            data: Object.values(gc),
            backgroundColor: labels.map((g) => COL[g]),
            borderColor: seg,
            borderWidth: 2,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        cutout: "58%",
        plugins: { legend: { position: "bottom", labels: { color: AX, font: { size: 11 } } } },
        ...pickHandlers(labels, onPick),
      }}
    />
  );
}
