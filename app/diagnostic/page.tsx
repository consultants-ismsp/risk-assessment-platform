"use client";

// ISMS-P 진단 점수 페이지. [트랙 — ISMS-P 관리체계 기반]
// 관리체계 점검 결과(assessment)가 있으면 분야별 보안수준·레이더·진단 구분별 보안지수 표시.
import { useRiskData } from "@/context/RiskDataContext";
import DiagnosticScore from "@/components/DiagnosticScore";
import MgmtRiskTable from "@/components/MgmtRiskTable";

export default function DiagnosticPage() {
  const { assessment, relation } = useRiskData();

  return (
    <div className="wrap">
      <div className="sech">
        <i />
        <b>수준평가</b>
        <span className="track t2">관리체계</span>
      </div>

      {assessment ? (
        <>
          <DiagnosticScore result={assessment} />

          {relation && relation.matched.length > 0 && (
            <>
              <div className="sech" style={{ marginTop: 28 }}>
                <i />
                <b>관리적 위험 (취약점) · {relation.matched.length}건</b>
              </div>
              <div className="banner">
                수준평가 <b style={{ color: "var(--mi)" }}>미흡(P)</b>·
                <b style={{ color: "var(--hi)" }}>취약(N)</b> 항목을 관리적 위험으로 전개한{" "}
                <b>{relation.matched.length}</b>건입니다. 위험평가(관리체계)에서 <b>가중치로 매긴
                평가값(위험도)</b> 높은 순 = <b>우선순위</b>로 정렬했습니다.
              </div>
              <MgmtRiskTable rel={relation} />
            </>
          )}
        </>
      ) : (
        <div className="drop">
          <h2>표시할 진단 점수가 없습니다</h2>
          <p>
            메인페이지의 <b>기능 가동</b>으로 <b>위험평가보고서</b>와 <b>수준평가보고서</b>를 함께
            올리면(수준평가 진단결과 Y/P/N/N·A 기준) 분야별 보안수준·레이더·진단 구분별 보안지수가
            자동 생성됩니다.
          </p>
        </div>
      )}
    </div>
  );
}
