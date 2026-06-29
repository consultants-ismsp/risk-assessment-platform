// 기능 가동: 넣은 문서에 해당하는 부분만 파싱한다.
//  - 위험평가보고서(.xlsx) → rows(자산취약점, 대시보드) + (관리체계 시트) 관계성 재료
//  - 수준평가보고서(.xlsx) → assessment(GAP 진단 399, 진단 점수)
//  - 두 보고서가 모두 있으면 relation(관리적 위험 161) 도출
import * as XLSX from "xlsx";
import { parseWB } from "@/lib/parseWorkbook";
import { normalize } from "@/lib/normalize";
import { parseLevel, assessmentFromLevel } from "@/lib/parseLevelAssessment";
import { parseMgmtRisk } from "@/lib/parseMgmtRisk";
import { buildRelation, type RelationResult } from "@/lib/buildRelation";
import type { AssessmentResult } from "@/lib/parseAssessment";
import type { RiskRow } from "@/lib/types";

async function readWB(file: File): Promise<XLSX.WorkBook> {
  const buf = await file.arrayBuffer();
  return XLSX.read(new Uint8Array(buf), { type: "array" });
}

// 자산취약점 시트의 미작성 빈 행(항목코드만 있고 SV·등급 없음)은 제외한다.
const isComplete = (r: RiskRow) => r.sv != null && !!r.grade;

export interface LoadedDocs {
  rows?: RiskRow[]; // 위험평가 제공 시
  assessment?: AssessmentResult; // 수준평가 제공 시
  relation?: RelationResult; // 두 보고서 모두 제공 시
}

export async function loadDocs(opts: {
  riskFile?: File | null;
  levelFile?: File | null;
}): Promise<LoadedDocs> {
  const out: LoadedDocs = {};
  let level = null as ReturnType<typeof parseLevel> | null;
  let mgmt = null as ReturnType<typeof parseMgmtRisk> | null;

  if (opts.riskFile) {
    const wb = await readWB(opts.riskFile);
    out.rows = parseWB(wb).map(normalize).filter(isComplete);
    if (!out.rows.length)
      throw new Error("위험평가보고서에서 「3. 위험평가(자산취약점 기반)」 데이터를 찾지 못했습니다.");
    mgmt = parseMgmtRisk(wb); // 관리체계 시트(관계성용, 없을 수 있음)
  }

  if (opts.levelFile) {
    const wb = await readWB(opts.levelFile);
    level = parseLevel(wb);
    if (!level)
      throw new Error(
        "수준평가보고서에서 GAP 진단 데이터를 찾지 못했습니다(세부번호·진단결과 칼럼이 있는 시트 필요)."
      );
    out.assessment = assessmentFromLevel(level);
  }

  // 두 보고서가 모두 있을 때만 관리적 위험(161) 도출
  if (level && mgmt) out.relation = buildRelation(level, mgmt);

  return out;
}
