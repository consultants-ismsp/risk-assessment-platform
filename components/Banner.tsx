// "데이터셋: 파일명 · 총 N건 · 높음/보통/낮음" 요약 배너. (원본 banner 동일)
import type { RiskRow } from "@/lib/types";

export default function Banner({ data, label }: { data: RiskRow[]; label: string }) {
  const hi = data.filter((d) => d.grade === "높음").length;
  const mi = data.filter((d) => d.grade === "보통").length;
  const lo = data.filter((d) => d.grade === "낮음").length;
  return (
    <div className="banner">
      데이터셋: <b>{label}</b> · 총 {data.length}건 · 등급 높음 {hi} / 보통 {mi} / 낮음 {lo}
    </div>
  );
}
