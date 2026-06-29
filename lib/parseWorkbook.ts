// 원본 v4.0 의 parseWB 를 타입만 입혀 그대로 이식.
// 시트 인식 규칙, "항목코드" 헤더 탐지, 칼럼 상대 오프셋(O(k)) 계산, 에러 메시지를 바꾸지 않는다.
import * as XLSX from "xlsx";
import { THREATS } from "@/lib/data/threats";
import { num, gradeOf } from "@/lib/normalize";
import type { RiskRow } from "@/lib/types";

export function parseWB(wb: XLSX.WorkBook): RiskRow[] {
  const sn =
    wb.SheetNames.find((n) => /^3\b/.test(n.trim()) && n.includes("위험평가")) ||
    wb.SheetNames.find((n) => n.includes("위험평가") && n.includes("자산")) ||
    wb.SheetNames.find((n) => n.includes("위험평가"));
  if (!sn) throw new Error("「3. 위험평가(자산취약점 기반)」 시트를 찾지 못함");
  const ws = wb.Sheets[sn];
  const grid = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, raw: true, defval: null });

  // 상단 12행 안에서 "항목코드" 헤더 위치를 찾는다.
  let hr = -1,
    cc = -1;
  for (let r = 0; r < Math.min(grid.length, 12); r++) {
    const row = grid[r] || [];
    const j = row.findIndex((c) => c != null && String(c).replace(/\s/g, "") === "항목코드");
    if (j >= 0) {
      hr = r;
      cc = j;
      break;
    }
  }
  if (hr < 0) throw new Error("헤더(항목코드)를 인식하지 못함");

  const O = (k: number) => cc + k; // 항목코드 기준 상대 오프셋
  const rows: RiskRow[] = [];
  for (let r = hr + 1; r < grid.length; r++) {
    const g = grid[r] || [];
    const code = g[O(0)];
    if (code == null || String(code).trim() === "") continue;
    const F = num(g[O(-4)]),
      N = num(g[O(4)]),
      H = num(g[O(-2)]),
      I2 = num(g[O(-3)]);
    let tc = g[O(5)];
    tc = tc == null ? "" : String(tc).trim();
    let ts = num(g[O(6)]);
    if (ts == null && THREATS[tc as string]) ts = +THREATS[tc as string].score;
    let rC = num(g[O(8)]),
      rI = num(g[O(9)]),
      rA = num(g[O(10)]),
      sv = num(g[O(11)]);
    if (rC == null && F != null && N != null && ts != null) rC = F + N + ts;
    if (rI == null && I2 != null && N != null && ts != null) rI = I2 + N + ts;
    if (rA == null && H != null && N != null && ts != null) rA = H + N + ts;
    if (sv == null && rC != null && rI != null && rA != null) sv = rC + rI + rA;
    let grade = g[O(12)];
    grade = grade == null || grade === "" ? gradeOf(sv) : String(grade).trim();
    rows.push({
      no: num(g[O(-8)]) ?? rows.length + 1,
      assetGroup: (g[O(-7)] as string) || "",
      assetUse: (g[O(-6)] as string) || "",
      host: (g[O(-5)] as string) || "",
      cC: F,
      cI: I2,
      cA: H,
      area: (g[O(-1)] || "").toString().trim(),
      code: String(code).trim(),
      item: (g[O(1)] as string) || "",
      status: (g[O(2)] as string) || "",
      vuln: N,
      threatCode: tc as string,
      threatScore: ts,
      scenario: (g[O(7)] as string) || "",
      rC,
      rI,
      rA,
      sv,
      grade: grade as string,
      fix: (g[O(13)] as string) || "",
      guide: (g[O(14)] as string) || "",
      treat: (g[O(15)] as string) || "위험관리",
      cost: num(g[O(16)]),
      manpower: num(g[O(17)]),
      difficulty: num(g[O(18)]),
      schedPlan: (g[O(19)] as string) || "",
      sched: (g[O(20)] as string) || "",
    });
  }
  if (!rows.length) throw new Error("데이터 행을 찾지 못함");
  return rows;
}
