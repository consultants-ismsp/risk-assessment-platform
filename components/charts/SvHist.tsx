"use client";

// 위험도(SV) 분포 곡선 (원본 cHist). 전체 DATA 기준.
import { Line } from "react-chartjs-2";
import { COL, chartColors } from "./chartSetup";
import { useTheme } from "@/context/ThemeContext";
import type { RiskRow } from "@/lib/types";

export default function SvHist({ data }: { data: RiskRow[] }) {
  const { AX, GR, seg, line, lineFill } = chartColors(useTheme().theme === "dark");
  const svs = data.map((x) => x.sv).filter((v): v is number => v != null);
  const mn = Math.min(...svs, 9);
  const mx = Math.max(...svs, 12);
  const labels: number[] = [];
  const vals: number[] = [];
  for (let s = mn; s <= mx; s++) {
    labels.push(s);
    vals.push(svs.filter((v) => v === s).length);
  }

  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label: "건수",
            data: vals,
            borderColor: line,
            borderWidth: 2,
            fill: true,
            backgroundColor: lineFill,
            tension: 0,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: labels.map((s) =>
              s >= 29 ? COL["높음"] : s >= 21 ? COL["보통"] : COL["낮음"]
            ),
            pointBorderColor: seg,
            pointBorderWidth: 1,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (c) => "SV " + c[0].label,
              label: (c) => c.raw + "건",
            },
          },
        },
        scales: {
          x: {
            title: { display: true, text: "위험도(SV)", color: AX, font: { size: 10 } },
            ticks: { color: AX, font: { size: 10 } },
            grid: { color: GR },
          },
          y: {
            title: { display: true, text: "건수", color: AX, font: { size: 10 } },
            beginAtZero: true,
            ticks: { color: AX, font: { size: 10 }, precision: 0 },
            grid: { color: GR },
          },
        },
      }}
    />
  );
}
