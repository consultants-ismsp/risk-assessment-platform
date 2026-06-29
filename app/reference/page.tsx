// 02 금융권 점검항목 근거. (원본 pageRef + 법령 역매핑 뷰)
import Checklist from "@/components/reference/Checklist";
import LawReverse from "@/components/reference/LawReverse";

export default function ReferencePage() {
  return (
    <div className="wrap">
      <div className="sech">
        <i />
        <b>근거</b>
        <span className="track t2">점검항목 399 · 10대 법령</span>
      </div>
      <div className="banner">
        금융보안원 「금융권에 적합한 ISMS-P 인증기준 점검항목(2023.12)」 기준 인증기준 101개·확인사항
        399개를 수록함. <b>ISMS-P 관리체계</b> 화면의 <b>점검항목 근거</b>를 클릭하면 해당 항목으로
        이동·강조됨.
      </div>

      <LawReverse />

      <Checklist />

      <div className="foot">
        출처: 금융보안원 자료실 「금융권에 적합한 ISMS-P 인증기준 점검항목」(2023.12) 엑셀 자료 기준
        수록 ·{" "}
        <a href="https://www.fsec.or.kr" target="_blank" rel="noreferrer">
          fsec.or.kr ↗
        </a>
      </div>
    </div>
  );
}
