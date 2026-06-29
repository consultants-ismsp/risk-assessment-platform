"use client";

// 첫 페이지(랜딩): CONSULTANTS의 ISMS-P AI 시각화 대시보드 히어로 + 기능 메뉴 카드.
// 메뉴 카드를 통해 현재 기능(대시보드/근거)으로 진입한다.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import RelationUpload from "@/components/RelationUpload";
import styles from "./landing.module.css";

export default function LandingPage() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // 헤더 '기능 가동'(/?open=1)으로 들어오면 패널을 자동으로 펼친다.
  useEffect(() => {
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("open") === "1")
      setOpen(true);
  }, []);

  // 업로드 패널을 펼치면 그 위치로 스크롤
  useEffect(() => {
    if (open) panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [open]);

  return (
    <div>
      <section className={styles.hero}>
        <div className={styles.inner}>
          <div className={styles.team}>CONSULTANTS</div>
          <h1 className={styles.title}>
            ISMS-P <em>AI 시각화 대시보드</em>
          </h1>
          <p className={styles.sub}>
            CONSULTANTS의 ISMS-P 위험평가·진단 AI 시각화 대시보드. 보고서를 올리면 위험평가
            대시보드·진단 점수·경영진 요약까지 한눈에 시각화됩니다. 엑셀 파싱은 브라우저에서
            처리되어 파일이 외부로 나가지 않습니다.
          </p>
          <div className={styles.ctas}>
            <button
              className={`${styles.btn} ${styles.primary}`}
              type="button"
              onClick={() => setOpen(true)}
            >
              기능 가동 (문서 업로드)
            </button>
          </div>
        </div>
      </section>

      {open && (
        <div ref={panelRef} className={styles.activatePanel}>
          <RelationUpload />
        </div>
      )}

      {/* 종합 — 두 보고서 업로드 + AI 경영진 요약 */}
      <div className={styles.featuresHead}>
        <span className={styles.trackTag}>종합</span>
        <b>종합 분석 · 보고</b>
        <span>두 보고서를 올려 전체 기능을 가동하고, AI로 경영진 요약을 생성합니다.</span>
      </div>
      <div className={styles.features}>
        <button
          type="button"
          className={styles.feature}
          style={{ textAlign: "left", cursor: "pointer", font: "inherit" }}
          onClick={() => setOpen(true)}
        >
          <span className={styles.featNo}>01</span>
          <h3>두 보고서 업로드 (전체 가동)</h3>
          <p>
            위험평가·수준평가 보고서를 함께 올리면 위험평가 대시보드·ISMS-P 진단 점수·종합 경영진
            요약이 모두 생성됩니다.
          </p>
          <div className={styles.go}>기능 가동 →</div>
        </button>
        <Link href="/summary" className={styles.feature}>
          <span className={styles.featNo}>02</span>
          <h3>경영진 요약</h3>
          <p>
            자산취약점 위험과 ISMS-P 관리 위험을 합산(378)하고, 컨설팅사 양식(.docx)에 맞춰
            입력한 API 키의 생성형 AI로 경영진 요약을 생성합니다.
          </p>
          <div className={styles.go}>경영진 요약 열기 →</div>
        </Link>
      </div>

      {/* 자산 기준 */}
      <div className={styles.featuresHead}>
        <span className={`${styles.trackTag} ${styles.trackTag2}`}>자산 기준</span>
        <b>자산취약점 기반 위험분석</b>
        <span>위험평가보고서(.xlsx) 한 개로 자산·취약점 중심의 위험을 분석합니다.</span>
      </div>
      <div className={styles.features}>
        <Link href="/dashboard" className={styles.feature}>
          <span className={styles.featNo}>03</span>
          <h3>위험평가 대시보드</h3>
          <p>
            위험평가보고서(.xlsx)를 업로드하면 KPI 7종·등급/SV/자산·영역·위협 차트·집중도
            히트맵·상세 드로어(자산취약점 위험도)를 자동 생성합니다.
          </p>
          <div className={styles.go}>대시보드 열기 →</div>
        </Link>
      </div>

      {/* ISMS-P 관리 기준 */}
      <div className={styles.featuresHead}>
        <span className={`${styles.trackTag} ${styles.trackTag3}`}>ISMS-P 관리 기준</span>
        <b>ISMS-P 관리체계 기반</b>
        <span>관리체계 점검 결과로 진단 점수를 보고, 인증기준 근거를 확인합니다.</span>
      </div>
      <div className={styles.features}>
        <Link href="/diagnostic" className={styles.feature}>
          <span className={styles.featNo}>04</span>
          <h3>ISMS-P 진단 점수</h3>
          <p>
            관리체계 점검 결과로 분야별 보안수준(레이더)·진단 구분별 보안지수를 제공합니다. 양호/미흡
            /취약/N·A 집계와 도메인 소계를 한눈에.
          </p>
          <div className={styles.go}>진단 점수 열기 →</div>
        </Link>
        <Link href="/reference" className={styles.feature}>
          <span className={styles.featNo}>05</span>
          <h3>금융권 점검항목 근거</h3>
          <p>
            금융보안원 기준 ISMS-P 인증기준 체크리스트와 10대 법령 라이브러리. ISMS-P 관리체계
            화면의 점검항목·법령 근거가 이 페이지로 연결됩니다.
          </p>
          <div className={styles.go}>근거 페이지 열기 →</div>
        </Link>
      </div>
    </div>
  );
}
