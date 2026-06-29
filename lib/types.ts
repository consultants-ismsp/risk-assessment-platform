// 원본 parseWB 가 만드는 행(row) 모양 그대로 타입화한다. (설계서 부록 A 기준)

export type Grade = "높음" | "보통" | "낮음";

export interface RiskRow {
  no: number;
  assetGroup: string;
  assetUse: string;
  host: string;
  cC: number | null; // 기밀성 영향
  cI: number | null; // 무결성 영향
  cA: number | null; // 가용성 영향
  area: string;
  code: string;
  item: string;
  status: string;
  vuln: number | null; // 취약점(위험도) 점수
  threatCode: string;
  threatScore: number | null;
  scenario: string | null;
  rC: number | null;
  rI: number | null;
  rA: number | null;
  sv: number | null; // 위험도(Severity)
  grade: Grade | string;
  fix: string;
  guide: string | null;
  treat: string;
  cost: number | null;
  manpower: number | null;
  difficulty: number | null;
  schedPlan: string;
  sched: string | null;
}
