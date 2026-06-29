"use client";

// 법령 역매핑 뷰: "법령 → 어떤 통제번호에서 인용되는지" 집계.
// 통제번호 칩을 누르면 아래 체크리스트의 해당 항목으로 스크롤·강조(기존 #chk- 해시 재사용).
import { useMemo, useState } from "react";
import Link from "next/link";
import { lawReverseMap } from "@/lib/lawReverse";

export default function LawReverse() {
  const [open, setOpen] = useState(false);
  const laws = useMemo(() => lawReverseMap(), []);

  return (
    <div style={{ marginBottom: 14 }}>
      <button
        className="lawrevToggle"
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "▾" : "▸"} 법령별 매핑 보기 — 적용 법령에서 인용한 통제항목
      </button>

      {open && (
        <div className="lawrevGrid">
          {laws.map(({ law, controls }) => (
            <div className="card" key={law.id}>
              <div className="lawrevHead">
                <b>{law.name}</b>
                <span className={`lawtag ${law.kind}`}>{law.kind}</span>
                <span className="laweff">{law.effectiveDate} 시행</span>
                <span className="lawrevCount">통제 {controls.length}개</span>
              </div>
              <div>
                {controls.map((c) => (
                  <Link
                    key={c.code}
                    className="pill"
                    href={`/reference#chk-${c.code}`}
                    title={c.articles.join(" · ")}
                  >
                    {c.code}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
