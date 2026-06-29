"use client";

// 진단영역 × 자산그룹 취약 건수 집중도 히트맵 (원본 renderHeatmap). 필터된 rows 기준.
import type { CSSProperties } from "react";
import { useTheme } from "@/context/ThemeContext";
import type { RiskRow } from "@/lib/types";

const TH: CSSProperties = { background: "var(--navy)", color: "#fff", padding: "7px 9px" };

export default function Heatmap({
  rows,
  onPick,
}: {
  rows: RiskRow[];
  onPick?: (area: string, assetGroup: string) => void;
}) {
  // 저강도 셀 텍스트: 다크=밝은 적색, 라이트=어두운 적색
  const lowText = useTheme().theme === "dark" ? "#ffb3ae" : "#7a1f1f";
  const ags = Array.from(new Set(rows.map((x) => x.assetGroup).filter(Boolean)));
  let ars = Array.from(new Set(rows.map((x) => x.area).filter(Boolean)));

  if (!ags.length || !ars.length) {
    return <div style={{ color: "var(--muted)", padding: 10 }}>표시할 데이터가 없음</div>;
  }

  // 영역 × 자산그룹 건수 매트릭스
  const cnt: Record<string, Record<string, number>> = {};
  let mx = 0;
  ars.forEach((a) => {
    cnt[a] = {};
    ags.forEach((g) => {
      const n = rows.filter((x) => x.area === a && x.assetGroup === g).length;
      cnt[a][g] = n;
      if (n > mx) mx = n;
    });
  });
  const rowTot = (a: string) => ags.reduce((s, g) => s + cnt[a][g], 0);
  const colTot = (g: string) => ars.reduce((s, a) => s + cnt[a][g], 0);
  // 행 합계 내림차순 정렬
  ars = ars.slice().sort((a, b) => rowTot(b) - rowTot(a));

  // 셀: 0이면 점, 아니면 빨강 농도. 값이 있으면 클릭 시 해당 영역×자산그룹으로 필터.
  function cell(n: number, area: string, asset: string) {
    const key = area + "|" + asset;
    if (!n)
      return (
        <td key={key} style={{ textAlign: "center", color: "var(--muted)", border: "1px solid var(--line)" }}>
          ·
        </td>
      );
    const r = mx ? n / mx : 0;
    const a = (0.12 + 0.85 * r).toFixed(2);
    const tc = r >= 0.45 ? "#fff" : lowText;
    return (
      <td
        key={key}
        onClick={onPick ? () => onPick(area, asset) : undefined}
        title={onPick ? `${area} · ${asset} — 클릭하면 필터` : undefined}
        style={{
          textAlign: "center",
          fontWeight: 700,
          color: tc,
          background: `rgba(226,59,59,${a})`,
          border: "1px solid var(--line)",
          cursor: onPick ? "pointer" : "default",
        }}
      >
        {n}
      </td>
    );
  }

  return (
    <table
      style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, whiteSpace: "nowrap" }}
    >
      <thead>
        <tr>
          <th style={{ position: "sticky", left: 0, zIndex: 3, textAlign: "left", ...TH }}>
            진단영역 \ 자산그룹
          </th>
          {ags.map((g) => (
            <th key={g} style={{ textAlign: "center", ...TH }}>
              {g}
            </th>
          ))}
          <th style={{ textAlign: "center", ...TH }}>합계</th>
        </tr>
      </thead>
      <tbody>
        {ars.map((a) => (
          <tr key={a}>
            <td
              style={{
                position: "sticky",
                left: 0,
                background: "var(--surface-2)",
                color: "var(--ink)",
                fontWeight: 700,
                border: "1px solid var(--line)",
              }}
            >
              {a}
            </td>
            {ags.map((g) => cell(cnt[a][g], a, g))}
            <td
              style={{
                textAlign: "center",
                fontWeight: 800,
                color: "var(--ink)",
                background: "var(--surface-2)",
                border: "1px solid var(--line)",
              }}
            >
              {rowTot(a)}
            </td>
          </tr>
        ))}
        <tr>
          <td
            style={{
              position: "sticky",
              left: 0,
              background: "var(--surface-2)",
              color: "var(--ink)",
              fontWeight: 800,
              border: "1px solid var(--line)",
            }}
          >
            합계
          </td>
          {ags.map((g) => (
            <td
              key={g}
              style={{
                textAlign: "center",
                fontWeight: 800,
                color: "var(--ink)",
                background: "var(--surface-2)",
                border: "1px solid var(--line)",
              }}
            >
              {colTot(g)}
            </td>
          ))}
          <td
            style={{
              textAlign: "center",
              fontWeight: 800,
              color: "#fff",
              background: "var(--navy)",
              border: "1px solid var(--line)",
            }}
          >
            {rows.length}
          </td>
        </tr>
      </tbody>
    </table>
  );
}
