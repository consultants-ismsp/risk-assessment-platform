"use client";

// 차트를 감싸 PNG 저장 버튼을 얹는다. (chartbox = 위치 기준)
// PNG는 항상 화이트 기준으로 저장: 다크 모드면 캡처 동안만 라이트로 강제(exportAsLight).
import type { ReactNode } from "react";
import { useTheme } from "@/context/ThemeContext";

function downloadChartPng(btn: HTMLElement, name: string) {
  const canvas = btn.parentElement?.querySelector("canvas");
  if (!canvas) return;
  // 투명 배경 대신 카드면 색을 깔아 저장
  const out = document.createElement("canvas");
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext("2d");
  if (ctx) {
    const bg =
      getComputedStyle(document.documentElement).getPropertyValue("--surface").trim() || "#ffffff";
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, 0, 0);
  }
  const a = document.createElement("a");
  a.href = out.toDataURL("image/png");
  a.download = name + ".png";
  a.click();
}

export default function ChartFrame({ name, children }: { name: string; children: ReactNode }) {
  const { exportAsLight } = useTheme();
  return (
    <div className="chartbox">
      <button
        className="png-btn no-print"
        type="button"
        title="PNG로 저장(화이트 기준)"
        onClick={(e) => {
          const btn = e.currentTarget;
          // 라이트로 강제한 뒤 캔버스가 다시 그려진 상태에서 저장
          exportAsLight(async () => downloadChartPng(btn, name));
        }}
      >
        ⬇PNG
      </button>
      {children}
    </div>
  );
}
