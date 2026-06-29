"use client";

// ISMS-P 진단 점수(분야별 보안수준) + 레이더 + 진단 구분별 보안지수 표.
// (이미지 3.1/3.2 에서 '컨설팅 후'(목표 100%) 제외 — 최초진단만)
import ScoreRadar from "@/components/charts/ScoreRadar";
import RatingPie from "@/components/charts/RatingPie";
import type { AssessmentResult, FieldScore } from "@/lib/parseAssessment";

const pct = (f: { total: number; level: number }) => (f.total > 0 ? `${f.level.toFixed(2)}%` : "—");
const okC = { color: "var(--lo)" };
const miC = { color: "var(--mi)" };
const vuC = { color: "var(--hi)" };

export default function DiagnosticScore({ result }: { result: AssessmentResult }) {
  const { fields, domains, overall, avgLevel } = result;

  return (
    <>
      <div className="banner">
        관리체계 점검 <b>{overall.total}</b>건 · 보안수준 <b>{overall.level.toFixed(2)}%</b>{" "}
        (분야 평균 {avgLevel.toFixed(2)}%) · 양호 <b style={okC}>{overall.ok}</b> / 미흡{" "}
        <b style={miC}>{overall.weak}</b> / 취약 <b style={vuC}>{overall.vuln}</b> / N/A {overall.na}
      </div>

      {/* 진단결과 판정값(Y/P/N/N·A) 의미 범례 — 표 컬럼(양호/미흡/취약)과 같은 매핑 */}
      <div className="banner" style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
        <b>판정값</b>
        <span>
          <b style={okC}>Y</b> 양호(이행)
        </span>
        <span>
          <b style={miC}>P</b> 미흡(부분이행)
        </span>
        <span>
          <b style={vuC}>N</b> 취약(미이행)
        </span>
        <span>
          <b>N/A</b> 해당없음
        </span>
      </div>

      {/* 진단 결과 분포(파이) + 분야별 보안수준(레이더) 2분할 */}
      <div className="grid2" style={{ marginBottom: 16 }}>
        <div className="card">
          <h3>진단 결과 분포 (양호/미흡/취약/N·A)</h3>
          <div style={{ position: "relative", height: 360 }}>
            <RatingPie ok={overall.ok} weak={overall.weak} vuln={overall.vuln} na={overall.na} />
          </div>
        </div>
        <div className="card">
          <h3>분야별 보안수준 (레이더)</h3>
          <div style={{ position: "relative", height: 360 }}>
            <ScoreRadar fields={fields} />
          </div>
        </div>
      </div>

      {domains.map((dom) => {
        const fs = fields.filter((f) => f.domain === dom.domain);
        return (
          <div key={dom.domain} style={{ marginBottom: 18 }}>
            <div className="domh">
              {dom.name}{" "}
              <span style={{ fontWeight: 600, opacity: 0.85 }}>· 보안수준 {dom.level.toFixed(2)}%</span>
            </div>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>통제항목(분야)</th>
                    <th style={{ textAlign: "center" }}>통제항목 수</th>
                    <th style={{ textAlign: "center" }}>양호</th>
                    <th style={{ textAlign: "center" }}>미흡</th>
                    <th style={{ textAlign: "center" }}>취약</th>
                    <th style={{ textAlign: "center" }}>N/A</th>
                    <th style={{ textAlign: "center" }}>보안수준</th>
                  </tr>
                </thead>
                <tbody>
                  {fs.map((f: FieldScore) => (
                    <tr key={f.field}>
                      <td>
                        {f.field} {f.fieldName}
                      </td>
                      <td style={{ textAlign: "center" }}>{f.total}</td>
                      <td style={{ textAlign: "center", ...okC }}>{f.ok}</td>
                      <td style={{ textAlign: "center", ...miC }}>{f.weak}</td>
                      <td style={{ textAlign: "center", ...vuC }}>{f.vuln}</td>
                      <td style={{ textAlign: "center" }}>{f.na}</td>
                      <td className="sv" style={{ textAlign: "center" }}>
                        {pct(f)}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ background: "var(--surface-2)", fontWeight: 800 }}>
                    <td>소계</td>
                    <td style={{ textAlign: "center" }}>{dom.total}</td>
                    <td style={{ textAlign: "center", ...okC }}>{dom.ok}</td>
                    <td style={{ textAlign: "center", ...miC }}>{dom.weak}</td>
                    <td style={{ textAlign: "center", ...vuC }}>{dom.vuln}</td>
                    <td style={{ textAlign: "center" }}>{dom.na}</td>
                    <td className="sv" style={{ textAlign: "center" }}>
                      {pct(dom)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      })}

      <div className="banner">
        전체 통계 — 통제항목 <b>{overall.total}</b> · 양호 <b style={okC}>{overall.ok}</b> / 미흡{" "}
        <b style={miC}>{overall.weak}</b> / 취약 <b style={vuC}>{overall.vuln}</b> / N/A {overall.na} ·
        보안수준 <b>{overall.level.toFixed(2)}%</b>
      </div>
    </>
  );
}
