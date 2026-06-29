"use client";

// 종합 경영진 요약 페이지. [종합] — 정적 숫자표는 빼고(대시보드와 중복) 합산 KPI 한 줄 +
// AI 종합 보고서(컨설팅사 docx 양식 따라 생성). 출력은 화면 마크다운.
import { useRiskData } from "@/context/RiskDataContext";
import AiReport from "@/components/AiReport";

export default function SummaryPage() {
  const { data, assessment, relation } = useRiskData();

  const asset = data.length;
  const mgmt = relation
    ? relation.matched.length
    : assessment
      ? assessment.overall.weak + assessment.overall.vuln
      : 0;
  const total = asset + mgmt;
  const hasAny = asset > 0 || mgmt > 0;

  return (
    <div className="wrap">
      <div className="sech">
        <i />
        <b>종합</b>
        <span className="track">AI 경영진 요약</span>
      </div>

      {!hasAny ? (
        <div className="drop">
          <h2>표시할 데이터가 없습니다</h2>
          <p>
            메인페이지의 <b>기능 가동</b>으로 <b>위험평가보고서</b>와 <b>수준평가보고서</b>를 함께
            올리면(또는 상단 <b>위험평가 업로드</b>), 종합 경영진 요약을 생성할 수 있습니다.
          </p>
        </div>
      ) : (
        <>
          <div className="kpis" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            <div className="kpi">
              <div className="n">{total}</div>
              <div className="l">총 위험 (자산 + 관리)</div>
            </div>
            <div className="kpi">
              <div className="n">{asset}</div>
              <div className="l">자산취약점 위험</div>
            </div>
            <div className="kpi mi">
              <div className="n">{mgmt}</div>
              <div className="l">ISMS-P 관리적 위험(P·N)</div>
            </div>
            <div className="kpi lo">
              <div className="n">
                {assessment ? `${assessment.overall.level.toFixed(1)}%` : "—"}
              </div>
              <div className="l">ISMS-P 보안수준</div>
            </div>
          </div>

          <div className="banner">
            총 위험 <b>{total}</b>건 = 자산취약점 <b>{asset}</b> + ISMS-P 관리적 위험 <b>{mgmt}</b>.
            아래 AI 종합 보고서로 경영진 요약을 생성하세요.
          </div>

          <AiReport />
        </>
      )}
    </div>
  );
}
