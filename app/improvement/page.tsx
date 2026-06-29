"use client";

// 개선·이행 화면. ④개선과제정의서(.docx) 내 과제표를 표로 직접 표시한다. 데이터 없으면 안내.
// (AI 종합 요약도 같은 actionPlan 데이터를 개선 로드맵 근거로 사용한다.)
import { useRiskData } from "@/context/RiskDataContext";
import ActionPlanTable from "@/components/ActionPlanTable";

export default function ImprovementPage() {
  const { actionPlan } = useRiskData();
  const has = !!actionPlan && actionPlan.rows.length > 0;

  return (
    <div className="wrap">
      <div className="sech">
        <i />
        <b>개선·이행</b>
        <span className="track">종합</span>
      </div>

      {has ? (
        <>
          <div className="banner">
            개선과제정의서 기준 개선·이행 과제 <b>{actionPlan!.rows.length}</b>건. 관련 통제/점검항목
            코드를 누르면 <b>근거</b> 페이지로 이동합니다.
          </div>
          <ActionPlanTable ap={actionPlan!} />
        </>
      ) : (
        <div className="drop">
          <h2>표시할 개선·이행 과제가 없습니다</h2>
          <p>
            메인페이지의 <b>기능 가동</b>으로 <b>개선과제정의서(.docx)</b>를 올리면 개선과제명·관련
            통제/항목·우선순위·담당·일정 등 과제가 표로 표시됩니다.
          </p>
        </div>
      )}
    </div>
  );
}
