// ISMS-P 관리체계 점검 시트 파싱 → 분야별 양호/미흡/취약/N/A 집계 + 보안수준.
// 보안수준 = (양호 + 0.5×미흡) / (통제항목수 − N/A).  [이미지 3.1/3.2 역산으로 검증한 공식]
// - 평가 컬럼(양호/미흡/취약/N/A 텍스트)을 자동 탐지하므로 파일마다 위치가 달라도 동작.
// - 항목코드(예 "1.1.3-2")의 앞 "N.N" 으로 분야를 정한다.
import * as XLSX from "xlsx";
import { CHECKLIST } from "@/lib/data/checklist";

export type Rating = "양호" | "미흡" | "취약" | "N/A";

export interface FieldScore {
  domain: string;
  field: string; // "1.1"
  fieldName: string; // "관리체계 기반 마련"
  total: number; // 평가된 통제항목 수(양호+미흡+취약+N/A)
  ok: number;
  weak: number;
  vuln: number;
  na: number;
  level: number; // 보안수준 % (0~100)
}
export interface DomainScore {
  domain: string;
  name: string;
  total: number;
  ok: number;
  weak: number;
  vuln: number;
  na: number;
  level: number;
}
export interface AssessmentResult {
  fields: FieldScore[];
  domains: DomainScore[];
  overall: { total: number; ok: number; weak: number; vuln: number; na: number; level: number };
  avgLevel: number; // 분야 단순평균(이미지 3.1 평균)
}

const DOMAIN_NAME: Record<string, string> = {
  "1": "1. 관리체계 수립 및 운영",
  "2": "2. 보호대책 요구사항",
  "3": "3. 개인정보 처리 단계별 요구사항",
};

// CHECKLIST 에서 분야 정의(순서 보존: domain.field 자연 정렬)
function fieldDefs() {
  const seen = new Map<string, { domain: string; field: string; fieldName: string }>();
  CHECKLIST.forEach((o) => {
    if (!seen.has(o.field)) seen.set(o.field, { domain: o.domain, field: o.field, fieldName: o.fieldName });
  });
  return [...seen.values()].sort((a, b) =>
    a.field.localeCompare(b.field, "ko", { numeric: true })
  );
}

// 평가 등급 정규화. 두 가지 표기를 지원:
//  ① 양호/미흡/취약/N/A 직접 표기
//  ② 기존대책 현황 이행(Y)/부분이행(P)/미이행(N) → 양호/미흡/취약 (ISMS-P GAP 분석 관행)
//  · 해당없음/N/A → N/A
function normRating(v: unknown): Rating | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const k = s.replace(/\s/g, "");
  if (s.includes("양호")) return "양호";
  if (s.includes("미흡")) return "미흡";
  if (s.includes("취약")) return "취약";
  if (k.includes("해당없음") || /^n\s*\/?\s*a$/i.test(s) || s === "-") return "N/A";
  // 이행/부분이행/미이행
  if (k.includes("부분이행")) return "미흡";
  if (k.includes("미이행")) return "취약";
  if (k.includes("이행")) return "양호";
  // 단일문자 Y/P/N (대소문자)
  if (k === "Y") return "양호";
  if (k === "P") return "미흡";
  if (k === "N") return "취약";
  return null;
}

const levelOf = (ok: number, weak: number, na: number, total: number) =>
  total - na > 0 ? ((ok + 0.5 * weak) / (total - na)) * 100 : 0;

export function parseAssessment(wb: XLSX.WorkBook): AssessmentResult | null {
  // "관리체계" 점검 시트 우선(자산취약점 시트 제외)
  const sn =
    wb.SheetNames.find((n) => n.includes("관리체계")) ||
    wb.SheetNames.find((n) => n.includes("점검") && !n.includes("자산"));
  if (!sn) return null;

  const grid = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[sn], { header: 1, raw: true, defval: null });

  // "항목코드" 헤더 + 코드 컬럼 찾기
  let hr = -1,
    codeCol = -1;
  for (let r = 0; r < Math.min(grid.length, 10); r++) {
    const row = grid[r] || [];
    const j = row.findIndex((c) => c != null && String(c).replace(/\s/g, "") === "항목코드");
    if (j >= 0) {
      hr = r;
      codeCol = j;
      break;
    }
  }
  if (hr < 0) return null;

  const isCode = (v: unknown) => /^\d+\.\d+/.test(String(v ?? "").trim());
  const dataRows = grid.slice(hr + 1).filter((g) => g && isCode(g[codeCol]));
  if (!dataRows.length) return null;

  // 평가 컬럼 자동 탐지: 양호/미흡/취약/N/A 가 가장 많은 컬럼
  const width = dataRows.reduce((m, g) => Math.max(m, g.length), 0);
  let ratingCol = -1,
    best = 0;
  for (let c = 0; c < width; c++) {
    if (c === codeCol) continue;
    let n = 0;
    for (const g of dataRows) if (normRating(g[c])) n++;
    if (n > best) {
      best = n;
      ratingCol = c;
    }
  }
  if (ratingCol < 0 || best === 0) return null; // 평가값 없음

  // 분야별 집계
  const defs = fieldDefs();
  const byField = new Map<string, FieldScore>();
  defs.forEach((d) =>
    byField.set(d.field, { ...d, total: 0, ok: 0, weak: 0, vuln: 0, na: 0, level: 0 })
  );

  for (const g of dataRows) {
    const m = String(g[codeCol]).match(/^(\d+\.\d+)/);
    const rating = normRating(g[ratingCol]);
    if (!m || !rating) continue;
    const fs = byField.get(m[1]);
    if (!fs) continue;
    fs.total++;
    if (rating === "양호") fs.ok++;
    else if (rating === "미흡") fs.weak++;
    else if (rating === "취약") fs.vuln++;
    else fs.na++;
  }

  const fields = defs.map((d) => byField.get(d.field)!);
  fields.forEach((f) => (f.level = levelOf(f.ok, f.weak, f.na, f.total)));

  // 도메인 집계
  const domains: DomainScore[] = ["1", "2", "3"].map((dom) => {
    const fs = fields.filter((f) => f.domain === dom);
    const sum = (k: "total" | "ok" | "weak" | "vuln" | "na") => fs.reduce((s, f) => s + f[k], 0);
    const total = sum("total"),
      ok = sum("ok"),
      weak = sum("weak"),
      vuln = sum("vuln"),
      na = sum("na");
    return { domain: dom, name: DOMAIN_NAME[dom], total, ok, weak, vuln, na, level: levelOf(ok, weak, na, total) };
  });

  const oTotal = domains.reduce((s, d) => s + d.total, 0);
  const oOk = domains.reduce((s, d) => s + d.ok, 0);
  const oWeak = domains.reduce((s, d) => s + d.weak, 0);
  const oVuln = domains.reduce((s, d) => s + d.vuln, 0);
  const oNa = domains.reduce((s, d) => s + d.na, 0);

  const evaluated = fields.filter((f) => f.total > 0);
  const avgLevel = evaluated.length
    ? evaluated.reduce((s, f) => s + f.level, 0) / evaluated.length
    : 0;

  return {
    fields,
    domains,
    overall: { total: oTotal, ok: oOk, weak: oWeak, vuln: oVuln, na: oNa, level: levelOf(oOk, oWeak, oNa, oTotal) },
    avgLevel,
  };
}
