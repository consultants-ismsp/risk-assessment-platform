"use client";

// Chart.js 등록(한 번) + 원본 renderCharts 의 공유 상수/옵션.
import {
  Chart as ChartJS,
  ArcElement,
  LineElement,
  PointElement,
  BarElement,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  Tooltip,
  Legend,
  Filler,
  Title,
  type ChartOptions,
} from "chart.js";

ChartJS.register(
  ArcElement,
  LineElement,
  PointElement,
  BarElement,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  Tooltip,
  Legend,
  Filler,
  Title
);

// 등급색 (다크에서 또렷하게 — 토큰 --hi/--mi/--lo 와 동일 톤)
export const COL: Record<string, string> = {
  높음: "#f0564f",
  보통: "#f0a93a",
  낮음: "#2ecc71",
};
export const AX = "#94a2bf"; // 축 라벨(밝은 회청)
export const GR = "rgba(148, 162, 191, 0.16)"; // 그리드(다크용 옅은 선)

// 테마별 차트 색(캔버스는 CSS 변수를 못 타므로 직접 계산). 3색 팔레트 기반.
// AX=축 라벨, GR=그리드, seg=도넛/포인트 보더(카드면), line/lineFill=SV 곡선, bar=막대.
export function chartColors(dark: boolean) {
  return {
    AX: dark ? "#acbdcb" : "#647585",
    GR: dark ? "rgba(172, 189, 203, 0.18)" : "#d7dde3",
    seg: dark ? "#122742" : "#ffffff",
    line: dark ? "#6f9bd8" : "#112c55",
    lineFill: dark ? "rgba(111, 155, 216, 0.18)" : "rgba(17, 44, 85, 0.12)",
    bar: dark ? "#6f9bd8" : "#2c4a7a",
  };
}

// 차트 클릭 → 필터 연동용 핸들러. 클릭한 막대/세그먼트의 라벨을 onPick 으로 넘긴다.
// (커서도 요소 위에서 pointer 로 바뀐다.)
export function pickHandlers(labels: Array<string | number>, onPick?: (label: string) => void) {
  return {
    onClick: (_e: unknown, els: Array<{ index: number }>) => {
      if (onPick && els.length) onPick(String(labels[els[0].index]));
    },
    onHover: (e: { native?: Event | null }, els: unknown[]) => {
      const t = e?.native?.target as HTMLElement | undefined;
      if (t) t.style.cursor = els.length ? "pointer" : "default";
    },
  };
}

// 원본 baseOpt
export const baseOpt: ChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: AX, font: { size: 10 } } } },
  scales: {
    x: { ticks: { color: AX, font: { size: 10 } }, grid: { color: GR } },
    y: { ticks: { color: AX, font: { size: 10 } }, grid: { color: GR }, beginAtZero: true },
  },
};
