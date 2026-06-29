"use client";

// ISMS-P 관리적 위험(취약점) 표 — 수준평가 미흡(P)·취약(N) 항목의 취약점·위협·평가값(161건).
// 위험평가(관리체계)에서 가중치로 매긴 '평가값' 내림차순 = 우선순위 순으로 정렬해 보여준다.
// 트랙2는 통제항목별로 법령·점검항목 근거를 함께 보여준다(트랙1엔 없음).
import Link from "next/link";
import { lawsForCode } from "@/lib/lawForArea";
import type { RelationResult } from "@/lib/buildRelation";
import styles from "./RelationView.module.css";

export default function MgmtRiskTable({ rel }: { rel: RelationResult }) {
  // 평가값(가중치 반영 위험도) 높은 순 → 같으면 취약(N)>미흡(P) → 세부번호 순
  const rank = (r: string) => (r === "N" ? 0 : 1);
  const items = [...rel.matched].sort(
    (a, b) =>
      b.riskValue - a.riskValue ||
      rank(a.result) - rank(b.result) ||
      a.code.localeCompare(b.code, "ko", { numeric: true })
  );
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            <th style={{ textAlign: "center", width: 48 }}>순위</th>
            <th style={{ width: 84 }}>세부번호</th>
            <th>통제항목 / 평가항목</th>
            <th style={{ textAlign: "center", width: 54 }}>판정</th>
            <th>취약점(미흡/취약 현황)</th>
            <th>연결 위협</th>
            <th style={{ textAlign: "center", width: 72 }} title="위험평가(관리체계)에서 가중치로 매긴 위험도 — 우선순위 기준">
              평가값↓
            </th>
            <th>법령·점검항목 근거</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, idx) => {
            const laws = lawsForCode(it.code);
            return (
              <tr key={it.code}>
                <td style={{ textAlign: "center", fontWeight: 800, color: "var(--muted)" }}>
                  {idx + 1}
                </td>
                <td className={styles.code}>{it.code}</td>
                <td>
                  <div className={styles.ctrl}>
                    {it.cat} {it.ctrlName}
                  </div>
                  <div className={styles.item}>{it.item}</div>
                </td>
                <td style={{ textAlign: "center" }}>
                  <span
                    className={`${styles.rb} ${it.result === "N" ? styles.rbN : styles.rbP}`}
                    title={it.result === "N" ? "취약(미이행)" : "미흡(부분이행)"}
                  >
                    {it.result}
                  </span>
                </td>
                <td>{it.vuln || "—"}</td>
                <td>
                  {it.threatCode && <span className={styles.tc}>{it.threatCode}</span>} {it.threat}
                </td>
                <td className="sv" style={{ textAlign: "center" }}>
                  {it.riskValue || "—"}
                </td>
                <td>
                  <Link className="chk" href={`/reference#chk-${it.code}`} title="점검항목 근거 보기">
                    {it.code}
                  </Link>
                  {laws.slice(0, 2).map(({ law }) => (
                    <a
                      key={law.id}
                      className="lk"
                      href={law.url}
                      target="_blank"
                      rel="noreferrer"
                      title={`${law.name} (${law.effectiveDate} 시행)`}
                    >
                      {law.name.length > 9 ? law.name.slice(0, 8) + "…" : law.name}
                    </a>
                  ))}
                  {laws.length > 2 && (
                    <span className="lk" title="그 외 적용 법령">
                      +{laws.length - 2}
                    </span>
                  )}
                  {laws.length === 0 && <span style={{ color: "var(--muted)" }}>—</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
