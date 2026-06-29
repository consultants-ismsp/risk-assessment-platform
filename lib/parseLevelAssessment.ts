// 수준평가보고서 GAP 진단 시트 파싱(시트명은 보고서 양식별로 다름:
// "2. GAP 진단 합본" 또는 "2. ISMS-P(금융보안원)" 등 → 이름 대신 내용으로 탐색).
// - 진단결과 판정값은 Y(이행) / P(부분이행) / N(미이행) / N/A(해당없음) 4가지.
// - 조인 키는 세부번호(예 "1.1.1-2"). 분류번호/분야/통제번호/통제항목은 병합셀이라 아래로 채워 쓴다.
// - 위험평가 대상(P·N) 추출은 buildRelation 에서 사용한다.
import * as XLSX from "xlsx";
import type { AssessmentResult, FieldScore, DomainScore } from "@/lib/parseAssessment";

export type LevelResult4 = "Y" | "P" | "N" | "N/A";

export interface LevelRow {
  mgmtNo: string; // 관리번호 (F-001)
  cat: string; // 분류번호 (1.1)
  catName: string; // 분야 (관리체계 기반 마련)
  ctrlNo: string; // 통제번호 (1.1.1)
  ctrlName: string; // 통제항목 (경영진의 참여)
  code: string; // 세부번호 (1.1.1-2)  ← 조인 키
  item: string; // 평가항목(확인 사항)
  result: LevelResult4 | ""; // 진단결과
  score: number; // 점수
  asis: string; // 점검현황(As-Is)
  action: string; // 개선 과제(Action Plan)
  priority: string; // 조치 우선순위
}

export interface LevelAssessment {
  rows: LevelRow[];
  pn: LevelRow[]; // 진단결과 P·N 만(위험평가 대상)
  summary: { total: number; Y: number; P: number; N: number; NA: number };
}

const norm = (v: unknown) => String(v ?? "").replace(/\s/g, "");

// 진단결과 정규화 → Y/P/N/N/A (혹시 모를 텍스트 표기도 흡수)
function normResult(v: unknown): LevelResult4 | "" {
  const s = String(v ?? "").trim();
  if (!s) return "";
  const k = s.replace(/\s/g, "").toUpperCase();
  if (k.includes("해당없음") || /^N\/?A$/.test(k) || s === "-") return "N/A";
  if (k.includes("부분이행")) return "P";
  if (k.includes("미이행")) return "N";
  if (k.includes("이행")) return "Y";
  if (k === "Y") return "Y";
  if (k === "P") return "P";
  if (k === "N") return "N";
  return "";
}

// 헤더 행에서 키워드(공백 무시 부분일치) 가 들어간 첫 컬럼 인덱스
function findCol(header: unknown[], ...keys: string[]): number {
  return header.findIndex((c) => {
    const t = norm(c);
    return keys.some((k) => t.includes(k));
  });
}

// 헤더 행(상단 12행 내) 에서 "세부번호" 와 "진단(결과)" 가 함께 있는 행 번호. 없으면 -1.
function headerRow(grid: unknown[][]): number {
  for (let r = 0; r < Math.min(grid.length, 12); r++) {
    const row = grid[r] || [];
    if (findCol(row, "세부번호") >= 0 && findCol(row, "진단결과", "진단") >= 0) return r;
  }
  return -1;
}

export function parseLevel(wb: XLSX.WorkBook): LevelAssessment | null {
  // GAP 진단 시트 탐색: 이름 힌트(GAP/진단합본/ISMS) 우선, 그래도 못 찾으면 모든 시트를
  // 내용(세부번호+진단결과 헤더)으로 검사한다. 보고서마다 시트명이 달라도 동작하게.
  const named = wb.SheetNames.filter(
    (n) => n.includes("GAP") || norm(n).includes("진단합본") || n.includes("ISMS")
  );
  const order = [...named, ...wb.SheetNames.filter((n) => !named.includes(n))];

  let grid: unknown[][] | null = null;
  let hr = -1;
  for (const n of order) {
    const g = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[n], {
      header: 1,
      raw: false,
      defval: "",
    });
    const h = headerRow(g);
    if (h >= 0) {
      grid = g;
      hr = h;
      break;
    }
  }
  if (!grid || hr < 0) return null;
  const H = grid[hr];

  const cCode = findCol(H, "세부번호");
  const cResult = findCol(H, "진단결과", "진단");
  const cMgmt = findCol(H, "관리번호");
  const cCat = findCol(H, "분류번호");
  const cCatName = findCol(H, "분야");
  const cCtrlNo = findCol(H, "통제번호");
  const cCtrlName = findCol(H, "통제항목");
  const cItem = findCol(H, "평가항목", "확인사항");
  const cScore = findCol(H, "점수");
  const cAsis = findCol(H, "점검현황", "AS-IS", "ASIS");
  const cAction = findCol(H, "개선과제", "이행과제", "ACTIONPLAN");
  const cPriority = findCol(H, "조치우선순위", "우선순위");

  const get = (g: unknown[], i: number) => (i >= 0 ? String(g[i] ?? "").trim() : "");
  const isCode = (v: string) => /^\d+\.\d+/.test(v);

  // 병합셀 보정용 캐리
  let cat = "",
    catName = "",
    ctrlNo = "",
    ctrlName = "";
  const rows: LevelRow[] = [];

  for (let r = hr + 1; r < grid.length; r++) {
    const g = grid[r] || [];
    const code = get(g, cCode);
    // 병합 컬럼 캐리 갱신(값이 있으면 갱신)
    if (get(g, cCat)) cat = get(g, cCat);
    if (get(g, cCatName)) catName = get(g, cCatName);
    if (get(g, cCtrlNo)) ctrlNo = get(g, cCtrlNo);
    if (get(g, cCtrlName)) ctrlName = get(g, cCtrlName);
    if (!isCode(code)) continue;

    rows.push({
      mgmtNo: get(g, cMgmt),
      cat,
      catName,
      ctrlNo,
      ctrlName,
      code,
      item: get(g, cItem),
      result: normResult(g[cResult]),
      score: Number(get(g, cScore)) || 0,
      asis: get(g, cAsis),
      action: get(g, cAction),
      priority: get(g, cPriority),
    });
  }
  if (!rows.length) return null;

  const summary = { total: rows.length, Y: 0, P: 0, N: 0, NA: 0 };
  rows.forEach((r) => {
    if (r.result === "Y") summary.Y++;
    else if (r.result === "P") summary.P++;
    else if (r.result === "N") summary.N++;
    else if (r.result === "N/A") summary.NA++;
  });
  const pn = rows.filter((r) => r.result === "P" || r.result === "N");

  return { rows, pn, summary };
}

// 수준평가 GAP 진단(399, Y/P/N/N·A) → ISMS-P 진단 점수(AssessmentResult).
// 분류번호(1.1 등)를 분야로, Y=양호·P=미흡·N=취약·N/A 로 집계. 보안수준 = (양호+0.5·미흡)/(통제수−N/A).
const DOMAIN_NAME: Record<string, string> = {
  "1": "1. 관리체계 수립 및 운영",
  "2": "2. 보호대책 요구사항",
  "3": "3. 개인정보 처리 단계별 요구사항",
};
const levelOf = (ok: number, weak: number, na: number, total: number) =>
  total - na > 0 ? ((ok + 0.5 * weak) / (total - na)) * 100 : 0;

export function assessmentFromLevel(level: LevelAssessment): AssessmentResult {
  const fmap = new Map<string, FieldScore>();
  for (const r of level.rows) {
    if (!r.result) continue;
    const m = r.code.match(/^(\d+\.\d+)/);
    if (!m) continue;
    const field = m[1];
    const domain = field.split(".")[0];
    const f =
      fmap.get(field) ||
      ({ domain, field, fieldName: r.catName || field, total: 0, ok: 0, weak: 0, vuln: 0, na: 0, level: 0 } as FieldScore);
    if (!f.fieldName && r.catName) f.fieldName = r.catName;
    f.total++;
    if (r.result === "Y") f.ok++;
    else if (r.result === "P") f.weak++;
    else if (r.result === "N") f.vuln++;
    else f.na++;
    fmap.set(field, f);
  }

  const fields = Array.from(fmap.values()).sort((a, b) =>
    a.field.localeCompare(b.field, "ko", { numeric: true })
  );
  fields.forEach((f) => (f.level = levelOf(f.ok, f.weak, f.na, f.total)));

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

  const oT = domains.reduce((s, d) => s + d.total, 0);
  const oOk = domains.reduce((s, d) => s + d.ok, 0);
  const oW = domains.reduce((s, d) => s + d.weak, 0);
  const oV = domains.reduce((s, d) => s + d.vuln, 0);
  const oNa = domains.reduce((s, d) => s + d.na, 0);
  const evaluated = fields.filter((f) => f.total > 0);
  const avgLevel = evaluated.length ? evaluated.reduce((s, f) => s + f.level, 0) / evaluated.length : 0;

  return {
    fields,
    domains,
    overall: { total: oT, ok: oOk, weak: oW, vuln: oV, na: oNa, level: levelOf(oOk, oW, oNa, oT) },
    avgLevel,
  };
}
