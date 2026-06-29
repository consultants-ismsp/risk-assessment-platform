// KPI 7장. 원본 renderKPI 의 계산식 그대로 (전체 DATA 기준).
import type { RiskRow } from "@/lib/types";

export default function KpiCards({ data }: { data: RiskRow[] }) {
  const n = data.length;
  const hi = data.filter((x) => x.grade === "높음").length;
  const mi = data.filter((x) => x.grade === "보통").length;
  const lo = data.filter((x) => x.grade === "낮음").length;
  const svs = data.map((x) => x.sv).filter((v): v is number => v != null);
  const avg = svs.length ? (svs.reduce((a, b) => a + b, 0) / svs.length).toFixed(1) : "-";
  const mx = svs.length ? Math.max(...svs) : "-";
  const mn = svs.length ? Math.min(...svs) : "-";

  // [클래스, 숫자, 라벨]
  const K: [string, string | number, string][] = [
    ["", n, "노출 위험"],
    ["hi", hi, "높음"],
    ["mi", mi, "보통"],
    ["lo", lo, "낮음"],
    ["", avg, "SV 평균"],
    ["", mx, "SV 최대"],
    ["", mn, "SV 최소"],
  ];

  return (
    <div className="kpis">
      {K.map((k, i) => (
        <div key={i} className={`kpi ${k[0]}`}>
          <div className="n">{k[1]}</div>
          <div className="l">{k[2]}</div>
        </div>
      ))}
    </div>
  );
}
