// 원본 v4.0 의 current() 를 DOM 의존 없는 순수 함수로 옮긴다.
// 등급칩 토글·자산그룹/진단영역 필터·검색·정렬 동작은 그대로.
import type { RiskRow } from "@/lib/types";

export interface FilterState {
  query: string; // 검색어 (Hostname·항목코드·진단항목 등)
  assetGroup: string; // "" = 전체
  area: string; // "" = 전체
  gradeOn: Record<string, number>; // {"높음":1,"보통":1,"낮음":1} — 0이면 숨김
  sortKey: keyof RiskRow;
  sortDir: number; // 1 | -1
}

export function currentRows(data: RiskRow[], f: FilterState): RiskRow[] {
  const q = f.query.trim().toLowerCase();
  // 등급칩이 꺼진 등급은 숨김. 세 등급 외 값은 항상 표시(원본과 동일).
  let rows = data.filter(
    (d) => f.gradeOn[d.grade as string] !== 0 || !["높음", "보통", "낮음"].includes(d.grade as string)
  );
  if (f.assetGroup) rows = rows.filter((d) => d.assetGroup === f.assetGroup);
  if (f.area) rows = rows.filter((d) => d.area === f.area);
  if (q)
    rows = rows.filter((d) =>
      [d.host, d.code, d.item, d.assetGroup, d.area, d.threatCode].some((v) =>
        String(v || "").toLowerCase().includes(q)
      )
    );
  // 정렬(원본은 in-place지만 여기선 복사본 정렬 — 결과 동일).
  rows = rows.slice().sort((a, b) => {
    let x = a[f.sortKey] as unknown;
    let y = b[f.sortKey] as unknown;
    if (x == null) x = "";
    if (y == null) y = "";
    if (typeof x === "number" && typeof y === "number") return (x - y) * f.sortDir;
    return String(x).localeCompare(String(y), "ko") * f.sortDir;
  });
  return rows;
}
