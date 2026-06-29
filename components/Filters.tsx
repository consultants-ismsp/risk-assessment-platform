// 필터 바: 등급 칩(높음/보통/낮음 토글) · 자산그룹/진단영역 select · 검색 · 카운트.
// 상태는 부모(page)가 관리, 여기선 표시/이벤트만. (원본 filters 영역 동일)
import { useMemo } from "react";
import type { RiskRow } from "@/lib/types";

interface Props {
  data: RiskRow[];
  gradeOn: Record<string, number>;
  onToggleGrade: (g: string) => void;
  assetGroup: string;
  onAssetGroup: (v: string) => void;
  area: string;
  onArea: (v: string) => void;
  query: string;
  onQuery: (v: string) => void;
  onReset: () => void;
  shownCount: number;
  totalCount: number;
}

const GRADES: { g: string; cls: string }[] = [
  { g: "높음", cls: "hi" },
  { g: "보통", cls: "mi" },
  { g: "낮음", cls: "lo" },
];

export default function Filters(p: Props) {
  // 원본 postLoad: 전체 DATA 에서 유니크 + 정렬
  const assetGroups = useMemo(
    () => Array.from(new Set(p.data.map((d) => d.assetGroup).filter(Boolean))).sort(),
    [p.data]
  );
  const areas = useMemo(
    () => Array.from(new Set(p.data.map((d) => d.area).filter(Boolean))).sort(),
    [p.data]
  );

  return (
    <div className="filters">
      <span style={{ fontSize: 11, color: "var(--muted)" }}>등급</span>
      {GRADES.map(({ g, cls }) => (
        <button
          key={g}
          className={`chip ${cls}${p.gradeOn[g] ? " on" : ""}`}
          type="button"
          onClick={() => p.onToggleGrade(g)}
        >
          {g}
        </button>
      ))}

      <select value={p.assetGroup} onChange={(e) => p.onAssetGroup(e.target.value)}>
        <option value="">자산그룹 전체</option>
        {assetGroups.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>

      <select value={p.area} onChange={(e) => p.onArea(e.target.value)}>
        <option value="">진단영역 전체</option>
        {areas.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>

      <input
        type="text"
        placeholder="Hostname·항목코드·진단항목 검색"
        value={p.query}
        onChange={(e) => p.onQuery(e.target.value)}
      />

      <button className="chip" type="button" onClick={p.onReset} title="모든 필터 초기화">
        ↺ 초기화
      </button>

      <span style={{ flex: 1 }} />
      <span style={{ fontSize: 11, color: "var(--muted)" }}>
        표시 {p.shownCount} / 전체 {p.totalCount} 건
      </span>
    </div>
  );
}
