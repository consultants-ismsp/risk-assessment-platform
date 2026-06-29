"use client";

// 상단 메뉴 바: 브랜드(팀명 CONSULTANTS) + 기능 메뉴 + 업로드/예시 CTA.
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useRiskData } from "@/context/RiskDataContext";
import { useTheme } from "@/context/ThemeContext";
import styles from "./SiteHeader.module.css";

// 상위 5메뉴(플랫). 메뉴 라벨 = 페이지 제목. 트랙 배지로 2트랙(자산취약점/관리체계)을 드러낸다.
// 종합 / 수준평가(트랙2) / 위험평가(트랙1) / 개선·이행 / 근거. 홈은 좌측 브랜드 로고로 이동.
const TABS = [
  { href: "/summary", label: "종합" },
  { href: "/diagnostic", label: "수준평가", badge: "관리체계" },
  { href: "/dashboard", label: "위험평가", badge: "자산취약점" },
  { href: "/improvement", label: "개선·이행" },
  { href: "/reference", label: "근거" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data, assessment, relation, clear } = useRiskData();
  const { theme, toggle } = useTheme();
  const light = theme === "light";

  const hasData = data.length > 0 || !!assessment || !!relation;
  function resetAll() {
    if (typeof window !== "undefined" && !window.confirm("불러온 데이터·진단 결과를 모두 지울까요?"))
      return;
    clear(); // data·assessment·relation·API키 + localStorage 비움 (테마는 유지)
    router.push("/");
  }

  return (
    <header className={styles.site}>
      <div className={styles.brand} onClick={() => router.push("/")} title="홈으로">
        <Image
          className="brand-logo"
          src={light ? "/consultants-logo.png" : "/consultants-logo-light.png"}
          alt="CONSULTANTS — YOUR PARTNER IN SECURITY"
          width={186}
          height={34}
          priority
          unoptimized
        />
      </div>

      <nav className={styles.menu}>
        {TABS.map((t) => {
          const on = pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`${styles.link}${on ? " " + styles.on : ""}`}
            >
              <span>{t.label}</span>
              {t.badge && <span className={styles.tabBadge}>{t.badge}</span>}
            </Link>
          );
        })}
      </nav>

      <div className={styles.spacer} />

      <div className={styles.cta}>
        <button
          className={`${styles.btn} ${styles.ghost}`}
          type="button"
          onClick={toggle}
          title={light ? "다크 테마로" : "라이트 테마로"}
        >
          {light ? "🌙" : "☀️"}
        </button>
        <button
          className={`${styles.btn} ${styles.solid}`}
          type="button"
          onClick={() => router.push("/?open=1")}
          title="문서 업로드 패널 열기"
        >
          기능 가동
        </button>
        {hasData && (
          <button
            className={`${styles.btn} ${styles.ghost}`}
            type="button"
            onClick={resetAll}
            title="불러온 데이터·캐시 비우기"
          >
            초기화
          </button>
        )}
      </div>
    </header>
  );
}
