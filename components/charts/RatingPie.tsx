"use client";

// 진단 결과 분포(양호/미흡/취약/N·A) 도넛 차트. 수준평가 399 분포 비율.
import { Doughnut } from "react-chartjs-2";
import { chartColors } from "./chartSetup";
import { useTheme } from "@/context/ThemeContext";

// 양호=초록, 미흡=주황, 취약=빨강, N/A=회색 (두 테마 모두 또렷)
const COLORS = ["#2a9d63", "#e6a23c", "#d64545", "#9aa7b4"];

export default function RatingPie({
  ok,
  weak,
  vuln,
  na,
}: {
  ok: number;
  weak: number;
  vuln: number;
  na: number;
}) {
  const { AX, seg } = chartColors(useTheme().theme === "dark");
  const labels = ["양호", "미흡", "취약", "N/A"];
  const data = [ok, weak, vuln, na];

  return (
    <Doughnut
      data={{
        labels,
        datasets: [
          {
            data,
            backgroundColor: COLORS,
            borderColor: seg,
            borderWidth: 2,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        cutout: "58%",
        plugins: {
          legend: { position: "bottom", labels: { color: AX, font: { size: 11 }, padding: 12 } },
          tooltip: {
            callbacks: {
              label: (c) => {
                const total = data.reduce((s, n) => s + n, 0) || 1;
                const v = Number(c.raw) || 0;
                return `${c.label}: ${v}건 (${((v / total) * 100).toFixed(1)}%)`;
              },
            },
          },
        },
      }}
    />
  );
}
