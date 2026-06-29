"use client";

// 점검항목 근거: CHECKLIST 를 도메인별 카드로 + 검색 + 카운트.
// 표/드로어에서 #chk-코드 로 진입하면 해당 항목으로 스크롤 + flash (원본 gotoCheck).
import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CHECKLIST, type ChecklistItem } from "@/lib/data/checklist";

const DN: Record<string, string> = {
  "1": "1. 관리체계 수립 및 운영",
  "2": "2. 보호대책 요구사항",
  "3": "3. 개인정보 처리 단계별 요구사항",
};
const DOMS = ["1", "2", "3"];

// 원본 filterRef 의 검색 대상(blob)과 동일
function blobOf(o: ChecklistItem): string {
  return (o.code + " " + o.name + " " + o.fieldName + " " + o.criteria + " " + o.checks.join(" ")).toLowerCase();
}

export default function Checklist() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const items = useMemo(() => CHECKLIST.map((o) => ({ o, blob: blobOf(o) })), []);
  const visible = items.filter((x) => !q || x.blob.includes(q));

  // 도메인별 전체 개수(원본 domh 의 "인증기준 N개")
  const domTotal = useMemo(() => {
    const m: Record<string, number> = {};
    DOMS.forEach((d) => (m[d] = CHECKLIST.filter((o) => o.domain === d).length));
    return m;
  }, []);

  // 해시(#chk-코드)로 들어오면 검색 초기화 + 스크롤 + flash
  useEffect(() => {
    function handle() {
      const m = window.location.hash.match(/^#chk-(.+)$/);
      if (!m) return;
      const code = decodeURIComponent(m[1]);
      setQuery("");
      setTimeout(() => {
        const el = document.getElementById("chk-" + code);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.classList.remove("flash");
          void el.offsetWidth; // 리플로우 강제 → 애니메이션 재시작
          el.classList.add("flash");
        }
      }, 60);
    }
    handle();
    window.addEventListener("hashchange", handle);
    return () => window.removeEventListener("hashchange", handle);
  }, []);

  return (
    <>
      <div className="refbar">
        <input
          type="text"
          placeholder="항목코드·인증기준명·확인사항 검색"
          style={{ minWidth: 320 }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span style={{ fontSize: 11, color: "var(--muted)" }}>
          표시 인증기준 {visible.length} / 101 (확인사항 399)
        </span>
        <span style={{ flex: 1 }} />
        <Link
          className="btn-back"
          href="/dashboard"
          style={{
            color: "var(--primary)",
            border: "1px solid var(--line)",
            background: "#fff",
            borderRadius: 7,
            padding: "8px 14px",
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          ← 대시보드로
        </Link>
      </div>

      {DOMS.map((dom) => {
        const domItems = visible.filter((x) => x.o.domain === dom);
        if (!domItems.length) return null;
        return (
          <Fragment key={dom}>
            <div className="domh">
              {DN[dom]}{" "}
              <span style={{ fontWeight: 600, opacity: 0.85 }}>· 인증기준 {domTotal[dom]}개</span>
            </div>
            {domItems.map(({ o }) => (
              <div className="citem" id={`chk-${o.code}`} key={o.code}>
                <div className="ch">
                  <span className="code">{o.code}</span>
                  <span className="nm">{o.name}</span>
                  <span className="fld">
                    {o.field} {o.fieldName}
                  </span>
                </div>
                <div className="cb">
                  <div className="crit">{o.criteria}</div>
                  {o.checks.length > 0 && (
                    <ol>
                      {o.checks.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            ))}
          </Fragment>
        );
      })}
    </>
  );
}
