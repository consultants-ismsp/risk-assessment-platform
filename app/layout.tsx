import type { Metadata } from "next";
import "./globals.css";
import { RiskDataProvider } from "@/context/RiskDataContext";
import { ThemeProvider } from "@/context/ThemeContext";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "CONSULTANTS · ISMS-P AI 시각화 대시보드",
  description: "CONSULTANTS의 ISMS-P 위험평가·진단 AI 시각화 대시보드",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <head>
        {/* 기본은 라이트. 저장된 테마가 dark 면 페인트 전에 적용(깜빡임 방지). CSP unsafe-inline 허용. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('rookies2.theme')==='dark')document.documentElement.classList.add('theme-dark')}catch(e){}",
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <RiskDataProvider>
            <SiteHeader />
            <main>{children}</main>
          </RiskDataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
