"use client";

// 우측 슬라이드 상세 (트랙1: 자산취약점 위험도). 자산/취약점/위협/위험도/조치.
// ESC·배경 클릭으로 닫기. 법령·점검항목 근거는 트랙2·근거 메뉴에서만 다룬다(여기엔 없음).
import { useEffect } from "react";
import { THREATS } from "@/lib/data/threats";
import type { RiskRow } from "@/lib/types";

export default function DetailDrawer({
  row,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
  position = "",
}: {
  row: RiskRow | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  position?: string;
}) {
  // ESC 닫기 + ←/→ 로 이전·다음 항목 이동
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!row) return;
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && hasPrev) onPrev?.();
      else if (e.key === "ArrowRight" && hasNext) onNext?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [row, onClose, onPrev, onNext, hasPrev, hasNext]);

  const open = row !== null;
  const tname = row ? THREATS[row.threatCode]?.name || "" : "";
  const dash = (v: number | null | undefined) => (v ?? "-");

  return (
    <>
      {open && <div className="drawer-backdrop" onClick={onClose} />}
      <div className={`drawer${open ? " open" : ""}`}>
        {row && (
          <>
            <div className="dh">
              <span className="x" onClick={onClose}>
                ✕
              </span>
              <div className="dnav">
                <button type="button" onClick={onPrev} disabled={!hasPrev} title="이전 항목 (←)">
                  ←
                </button>
                {position && <span className="dpos">{position}</span>}
                <button type="button" onClick={onNext} disabled={!hasNext} title="다음 항목 (→)">
                  →
                </button>
              </div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>
                {row.code} · {row.item || ""}
              </div>
              <div style={{ fontSize: 11, color: "var(--accent)", marginTop: 4 }}>
                {row.assetGroup || ""} · {row.host || ""} · {row.area || ""}
              </div>
            </div>

            <div className="db">
              <div className="sec">
                <div className="t">위험 산정</div>
                <div className="kv">
                  <div className="k">자산중요도</div>
                  <div>
                    C {dash(row.cC)} / I {dash(row.cI)} / A {dash(row.cA)}
                  </div>
                  <div className="k">취약점 위험도</div>
                  <div>{dash(row.vuln)}</div>
                  <div className="k">위협</div>
                  <div>
                    {row.threatCode || "-"} {tname ? `· ${tname}` : ""} (위협도 {dash(row.threatScore)})
                  </div>
                  <div className="k">위험도 C/I/A</div>
                  <div>
                    {dash(row.rC)} / {dash(row.rI)} / {dash(row.rA)}
                  </div>
                  <div className="k">SV / 등급</div>
                  <div>
                    <b style={{ fontSize: 15, color: "var(--navy)" }}>{dash(row.sv)}</b> &nbsp;
                    <span className={`g ${row.grade}`}>{row.grade}</span>
                  </div>
                  <div className="k">위험 처리방안</div>
                  <div>{row.treat || "위험관리"}</div>
                </div>
              </div>

              <div className="sec">
                <div className="t">취약성 현황</div>
                <div style={{ fontSize: 12 }}>{row.status || "-"}</div>
              </div>

              {row.fix && (
                <div className="sec">
                  <div className="t">개선 방안</div>
                  <div style={{ fontSize: 12 }}>{row.fix}</div>
                  {(row.cost || row.manpower || row.difficulty) && (
                    <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 11 }}>
                      비용 {dash(row.cost)} · 인력 {dash(row.manpower)} · 난이도 {dash(row.difficulty)}{" "}
                      · 조치시기(안) {row.schedPlan || "-"}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
