"use client";

// 다크/라이트 테마 상태 공유. 기본은 라이트. 토글 시 html.theme-dark 클래스 + localStorage 갱신.
// (차트 캔버스는 CSS 변수를 못 타므로, 차트가 이 값을 보고 색을 다시 계산한다.)
import { createContext, useContext, useEffect, useState } from "react";
import { Chart as ChartJS } from "chart.js";

type Theme = "dark" | "light";

interface ThemeValue {
  theme: Theme;
  toggle: () => void;
  // 차트 PNG 내려받기용: 캡처하는 동안만 라이트로 강제(화이트 기준). 끝나면 원복.
  exportAsLight: (run: () => Promise<void>) => Promise<void>;
}

const ThemeContext = createContext<ThemeValue | null>(null);

function applyClass(theme: Theme) {
  document.documentElement.classList.toggle("theme-dark", theme === "dark");
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // 기본 라이트로 시작, 마운트 후 실제 클래스(인라인 스크립트가 설정)에서 보정
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("theme-dark") ? "dark" : "light");
  }, []);

  function toggle() {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      applyClass(next);
      try {
        localStorage.setItem("rookies2.theme", next);
      } catch {
        // 무시
      }
      return next;
    });
  }

  // 다크일 때만 잠깐 라이트로 전환해 캡처. 차트가 라이트 색으로 다시 그려지도록 한 프레임 대기.
  // 캡처 동안에는 차트 애니메이션을 꺼서 전환 중간이 찍히지 않게 한다.
  async function exportAsLight(run: () => Promise<void>) {
    const wasDark = document.documentElement.classList.contains("theme-dark");
    const prevAnim = ChartJS.defaults.animation;
    if (wasDark) {
      ChartJS.defaults.animation = false;
      applyClass("light");
      setTheme("light");
      // React 리렌더 + 차트 재draw 반영 대기
      await new Promise((r) => setTimeout(r, 80));
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    }
    try {
      await run();
    } finally {
      if (wasDark) {
        applyClass("dark");
        setTheme("dark");
        ChartJS.defaults.animation = prevAnim;
      }
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, toggle, exportAsLight }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme 는 ThemeProvider 안에서만 사용할 수 있다.");
  return ctx;
}
