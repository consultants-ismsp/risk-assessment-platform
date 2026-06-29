// 관계성 분석: 수준평가 P·N 항목 ↔ 위험평가(관리체계) 취약점을 세부번호로 조인.
// - matched: 수준평가 P/N 인데 위험평가에도 전개된 항목(취약점·위협·평가값 보유).
// - levelOnly: P/N 인데 위험평가에 취약점 없음("위험평가 미전개").
// - riskOnly: 위험평가에 있는데 수준평가 P/N 에 없음("수준평가 근거 없음").
// Y·N/A 는 관계성 대상이 아니며 요약 카운트에만 반영한다.
import type { LevelAssessment, LevelRow } from "@/lib/parseLevelAssessment";
import type { MgmtRiskResult, MgmtRiskRow } from "@/lib/parseMgmtRisk";

export interface RelationItem {
  code: string; // 세부번호
  cat: string; // 분류번호 (1.1)
  catName: string; // 분야
  ctrlName: string; // 통제항목
  item: string; // 평가항목
  result: "P" | "N"; // 수준평가 판정
  // 위험평가(관리체계) 측 — 매칭된 경우만 채워짐
  vuln: string;
  threatCode: string;
  threat: string;
  threatLevel: number;
  riskValue: number;
  improve: string;
  matched: boolean;
}

export interface RelationResult {
  matched: RelationItem[];
  levelOnly: RelationItem[]; // P/N 인데 위험평가 미전개
  riskOnly: MgmtRiskRow[]; // 위험평가에만 존재
  byCat: { cat: string; catName: string; items: RelationItem[] }[];
  summary: {
    levelTotal: number;
    levelPN: number;
    riskTotal: number;
    matched: number;
    levelOnly: number;
    riskOnly: number;
    Y: number;
    NA: number;
  };
}

function toItem(l: LevelRow, m: MgmtRiskRow | undefined): RelationItem {
  return {
    code: l.code,
    cat: l.cat,
    catName: l.catName,
    ctrlName: l.ctrlName,
    item: l.item,
    result: l.result as "P" | "N",
    vuln: m?.vuln ?? "",
    threatCode: m?.threatCode ?? "",
    threat: m?.threat ?? "",
    threatLevel: m?.threatLevel ?? 0,
    riskValue: m?.riskValue ?? 0,
    improve: m?.improve ?? "",
    matched: !!m,
  };
}

export function buildRelation(level: LevelAssessment, risk: MgmtRiskResult): RelationResult {
  const riskByCode = new Map<string, MgmtRiskRow>();
  risk.rows.forEach((r) => {
    if (!riskByCode.has(r.code)) riskByCode.set(r.code, r);
  });

  const matched: RelationItem[] = [];
  const levelOnly: RelationItem[] = [];
  const matchedCodes = new Set<string>();

  level.pn.forEach((l) => {
    const m = riskByCode.get(l.code);
    if (m) {
      matched.push(toItem(l, m));
      matchedCodes.add(l.code);
    } else {
      levelOnly.push(toItem(l, undefined));
    }
  });

  // 위험평가에만 있는 항목(수준평가 P/N 집합에 없음)
  const pnCodes = new Set(level.pn.map((l) => l.code));
  const riskOnly = risk.rows.filter((r) => !pnCodes.has(r.code));

  // 분야(분류번호)별 그룹 — 자연 정렬
  const groups = new Map<string, { cat: string; catName: string; items: RelationItem[] }>();
  [...matched, ...levelOnly].forEach((it) => {
    const g = groups.get(it.cat) || { cat: it.cat, catName: it.catName, items: [] };
    g.items.push(it);
    groups.set(it.cat, g);
  });
  const byCat = [...groups.values()].sort((a, b) =>
    a.cat.localeCompare(b.cat, "ko", { numeric: true })
  );
  byCat.forEach((g) =>
    g.items.sort((a, b) => a.code.localeCompare(b.code, "ko", { numeric: true }))
  );

  return {
    matched,
    levelOnly,
    riskOnly,
    byCat,
    summary: {
      levelTotal: level.summary.total,
      levelPN: level.pn.length,
      riskTotal: risk.summary.total,
      matched: matched.length,
      levelOnly: levelOnly.length,
      riskOnly: riskOnly.length,
      Y: level.summary.Y,
      NA: level.summary.NA,
    },
  };
}
