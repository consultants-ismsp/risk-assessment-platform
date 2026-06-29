// 위험평가보고서 "3.위험평가(관리체계)" 시트 파싱.
// - 항목코드 = ISMS-P 세부번호(예 "1.1.3-2") → 수준평가와의 조인 키.
// - 기존대책 컬럼은 P(부분이행)/N(미이행) 판정. 취약점·위협·평가값·개선과제를 함께 뽑는다.
// - 헤더가 2~3행으로 쪼개져 있어, 항목코드 컬럼은 값 패턴으로, 나머지는 헤더존 키워드로 찾는다.
import * as XLSX from "xlsx";

export interface MgmtRiskRow {
  no: string;
  code: string; // 항목코드 = 세부번호 (조인 키)
  category: string; // 항목 분류
  item: string; // 평가 항목(확인 사항)
  vuln: string; // 취약점 현황(미흡/취약사항)
  measure: "P" | "N" | "Y" | ""; // 기존대책
  threatCode: string; // 위협코드 (GT-xx)
  threat: string; // 위협
  threatLevel: number; // 위협도
  riskValue: number; // 평가값
  improve: string; // 개선 과제
}

export interface MgmtRiskResult {
  rows: MgmtRiskRow[];
  summary: { total: number; P: number; N: number; Y: number };
}

const norm = (v: unknown) => String(v ?? "").replace(/\s/g, "");
const CODE_RE = /^\d+\.\d+(\.\d+)?(-\d+)?$/;

// 헤더존(여러 행)에서 키워드(공백무시 부분일치) 가 들어간 첫 컬럼.
// not 으로 제외어 지정(예: 위협 ↔ 위협코드/위협도 구분).
// 아래(데이터에 가까운 = 더 구체적) 헤더 행부터 스캔한다. 상단 병합 그룹헤더("위협")보다
// 하단 세부헤더("위협코드"/"위협")가 우선되어야 컬럼이 정확히 잡힌다.
function findCol(zone: unknown[][], keys: string[], not: string[] = []): number {
  for (let ri = zone.length - 1; ri >= 0; ri--) {
    const row = zone[ri];
    for (let c = 0; c < (row?.length ?? 0); c++) {
      const t = norm(row[c]);
      if (!t) continue;
      if (keys.some((k) => t.includes(k)) && !not.some((k) => t.includes(k))) return c;
    }
  }
  return -1;
}

function normMeasure(v: unknown): "P" | "N" | "Y" | "" {
  const k = norm(v).toUpperCase();
  if (k === "P" || k.includes("부분이행")) return "P";
  if (k === "N" || k.includes("미이행")) return "N";
  if (k === "Y" || k.includes("이행")) return "Y";
  return "";
}

export function parseMgmtRisk(wb: XLSX.WorkBook): MgmtRiskResult | null {
  // 관리체계 위험평가 시트(자산취약점 시트 제외)
  const sn = wb.SheetNames.find((n) => n.includes("관리체계") && !n.includes("자산"));
  if (!sn) return null;

  const grid = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[sn], {
    header: 1,
    raw: false,
    defval: "",
  });

  // 항목코드 컬럼 = 세부번호 패턴이 가장 많은 컬럼
  const width = grid.reduce((m, g) => Math.max(m, g?.length ?? 0), 0);
  let codeCol = -1,
    best = 0;
  for (let c = 0; c < width; c++) {
    let n = 0;
    for (const g of grid) if (CODE_RE.test(String(g?.[c] ?? "").trim())) n++;
    if (n > best) {
      best = n;
      codeCol = c;
    }
  }
  if (codeCol < 0 || best === 0) return null;

  // 데이터 시작 = codeCol 이 코드 패턴인 첫 행
  const dataStart = grid.findIndex((g) => CODE_RE.test(String(g?.[codeCol] ?? "").trim()));
  if (dataStart < 0) return null;
  const zone = grid.slice(0, dataStart); // 헤더존

  const cCat = findCol(zone, ["항목분류", "분류"]);
  const cItem = findCol(zone, ["평가항목", "확인사항"]);
  const cVuln = findCol(zone, ["취약점", "현황", "미흡"]);
  const cMeasure = findCol(zone, ["기존대책"]);
  const cThreatCode = findCol(zone, ["위협코드"]);
  const cThreat = findCol(zone, ["위협"], ["위협코드", "위협도"]);
  const cThreatLv = findCol(zone, ["위협도"]);
  const cRisk = findCol(zone, ["평가값"]);
  const cImprove = findCol(zone, ["개선과제", "개선"]);

  const get = (g: unknown[], i: number) => (i >= 0 ? String(g[i] ?? "").trim() : "");

  const rows: MgmtRiskRow[] = [];
  for (let r = dataStart; r < grid.length; r++) {
    const g = grid[r] || [];
    const code = String(g[codeCol] ?? "").trim();
    if (!CODE_RE.test(code)) continue;
    rows.push({
      no: get(g, 0),
      code,
      category: get(g, cCat),
      item: get(g, cItem),
      vuln: get(g, cVuln),
      measure: normMeasure(g[cMeasure]),
      threatCode: get(g, cThreatCode),
      threat: get(g, cThreat),
      threatLevel: Number(get(g, cThreatLv)) || 0,
      riskValue: Number(get(g, cRisk)) || 0,
      improve: get(g, cImprove),
    });
  }
  if (!rows.length) return null;

  const summary = { total: rows.length, P: 0, N: 0, Y: 0 };
  rows.forEach((r) => {
    if (r.measure === "P") summary.P++;
    else if (r.measure === "N") summary.N++;
    else if (r.measure === "Y") summary.Y++;
  });

  return { rows, summary };
}
