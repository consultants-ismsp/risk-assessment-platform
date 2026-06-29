"use client";

// 분야별 보안수준 레이더 (이미지 3.1 차트, 컨설팅 후 제외 — 최초진단만).
import { Radar } from "react-chartjs-2";
import { chartColors } from "./chartSetup";
import { useTheme } from "@/context/ThemeContext";
import type { FieldScore } from "@/lib/parseAssessment";

export default function ScoreRadar({ fields }: { fields: FieldScore[] }) {
  const { AX, GR, line, lineFill } = chartColors(useTheme().theme === "dark");
  const labels = fields.map((f) => f.fieldName);
  const data = fields.map((f) => Number(f.level.toFixed(1)));

  return (
    <Radar
      data={{
        labels,
        datasets: [
          {
            label: "보안수준(최초진단)",
            data,
            borderColor: line,
            backgroundColor: lineFill,
            borderWidth: 2,
            pointRadius: 2,
            pointBackgroundColor: line,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: AX, font: { size: 11 } } },
          tooltip: { callbacks: { label: (c) => `${c.label}: ${c.formattedValue}%` } },
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { color: AX, backdropColor: "transparent", font: { size: 9 }, stepSize: 20 },
            grid: { color: GR },
            angleLines: { color: GR },
            pointLabels: { color: AX, font: { size: 9 } },
          },
        },
      }}
    />
  );
}
