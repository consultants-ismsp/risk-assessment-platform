"use client";

// 데이터가 없을 때 보이는 안내. 업로드는 메인페이지의 '기능 가동'에서 한다.
import Link from "next/link";

export default function UploadDropzone() {
  return (
    <div className="drop">
      <h2>표시할 데이터가 없습니다</h2>
      <p>
        <Link href="/">메인페이지</Link>의 <b>기능 가동</b>에서 <b>위험평가보고서(.xlsx)</b>를
        올리면 자산취약점 기반 대시보드가 생성됩니다. 수준평가보고서까지 함께 올리면 ISMS-P 진단
        점수·종합 요약도 만들어집니다.
      </p>
    </div>
  );
}
