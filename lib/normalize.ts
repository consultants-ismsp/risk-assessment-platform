// 원본 v4.0 의 gradeOf / num / normalize / mapOf / itemsForArea 를 그대로 이식.
// 계산식·임계값은 바꾸지 않는다.
import { THREATS } from "@/lib/data/threats";
import { AREA_MAP, DEFAULT_MAP, type AreaMapEntry } from "@/lib/data/areaMap";
import type { RiskRow } from "@/lib/types";

// 위험도(sv) → 등급. 원본 gradeOf 그대로 (sv>=29 높음, >=21 보통, 그 외 낮음).
export function gradeOf(sv: number | string | null | undefined): string {
  if (sv === "" || sv == null || isNaN(sv as number)) return "";
  const n = +sv;
  return n >= 29 ? "높음" : n >= 21 ? "보통" : "낮음";
}

// 숫자 정규화. 원본 num 그대로.
export function num(v: unknown): number | null {
  return v === "" || v == null || isNaN(v as number) ? null : +(v as number);
}

// 진단영역 → 매핑(없으면 기본). 원본 mapOf 그대로.
export function mapOf(area: string): AreaMapEntry {
  return AREA_MAP[area] || DEFAULT_MAP;
}

// 영역의 ISMS-P 항목 목록을 코드/이름으로 분리. 원본 itemsForArea 그대로.
export function itemsForArea(area: string): { code: string; name: string }[] {
  return mapOf(area).ismsp.items.map((s) => {
    const t = String(s).trim();
    const sp = t.indexOf(" ");
    return { code: sp < 0 ? t : t.slice(0, sp), name: sp < 0 ? "" : t.slice(sp + 1) };
  });
}

// 위협점수 보정 + 위험도/등급 산정. 원본 normalize 그대로.
export function normalize(row: RiskRow): RiskRow {
  const r: RiskRow = Object.assign({}, row);
  if (r.threatScore == null && THREATS[r.threatCode]) r.threatScore = +THREATS[r.threatCode].score;
  if (r.sv == null) {
    const ts = r.threatScore;
    if (r.cC != null && r.vuln != null && ts != null) {
      r.rC = r.cC + r.vuln + ts;
      r.rI = (r.cI as number) + r.vuln + ts;
      r.rA = (r.cA as number) + r.vuln + ts;
      r.sv = r.rC + r.rI + r.rA;
    }
  }
  if (!r.grade) r.grade = gradeOf(r.sv);
  return r;
}
