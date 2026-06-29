// 두 트랙 종합 경영진 보고서용 압축 페이로드.
// 자산취약점(RiskRow) + ISMS-P 수준평가 진단(AssessmentResult) + (있으면)관계성(RelationResult).
import type { RiskRow } from "@/lib/types";
import type { AssessmentResult } from "@/lib/parseAssessment";
import type { RelationResult } from "@/lib/buildRelation";

function topCount(data: RiskRow[], key: "assetGroup" | "area", n: number) {
  const m: Record<string, number> = {};
  data.forEach((d) => {
    const v = d[key];
    if (v) m[v] = (m[v] || 0) + 1;
  });
  return Object.entries(m)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([name, cnt]) => ({ name, cnt }));
}

export function buildReportPayload(
  data: RiskRow[],
  assessment: AssessmentResult | null,
  relation: RelationResult | null
) {
  const asset =
    data.length > 0
      ? {
          total: data.length,
          grade: {
            높음: data.filter((d) => d.grade === "높음").length,
            보통: data.filter((d) => d.grade === "보통").length,
            낮음: data.filter((d) => d.grade === "낮음").length,
          },
          topRisks: [...data]
            .sort((a, b) => (b.sv ?? 0) - (a.sv ?? 0))
            .slice(0, 12)
            .map((d) => ({
              code: d.code,
              host: d.host,
              area: d.area,
              item: d.item,
              sv: d.sv,
              grade: d.grade,
            })),
          topAssetGroups: topCount(data, "assetGroup", 5),
          topAreas: topCount(data, "area", 8),
        }
      : null;

  const level = assessment
    ? {
        overallLevel: Number(assessment.overall.level.toFixed(2)),
        avgLevel: Number(assessment.avgLevel.toFixed(2)),
        total: assessment.overall.total,
        counts: {
          양호: assessment.overall.ok,
          미흡: assessment.overall.weak,
          취약: assessment.overall.vuln,
          "N/A": assessment.overall.na,
        },
        domains: assessment.domains.map((d) => ({
          name: d.name,
          level: Number(d.level.toFixed(1)),
          미흡: d.weak,
          취약: d.vuln,
        })),
        // 보안수준이 낮은(취약한) 분야 Top 5 — 미흡/취약 우선
        weakestFields: assessment.fields
          .filter((f) => f.total - f.na > 0)
          .sort((a, b) => a.level - b.level)
          .slice(0, 5)
          .map((f) => ({
            field: f.field,
            name: f.fieldName,
            level: Number(f.level.toFixed(1)),
            미흡: f.weak,
            취약: f.vuln,
          })),
      }
    : null;

  const rel = relation
    ? {
        levelPN: relation.summary.levelPN,
        matched: relation.summary.matched,
        topRisks: [...relation.matched]
          .sort((a, b) => b.riskValue - a.riskValue)
          .slice(0, 10)
          .map((it) => ({
            code: it.code,
            통제항목: it.ctrlName,
            판정: it.result,
            위협: it.threat,
            평가값: it.riskValue,
          })),
      }
    : null;

  return { asset, level, relation: rel };
}
