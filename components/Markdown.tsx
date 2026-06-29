"use client";

// 아주 작은 마크다운 렌더러(외부 의존 없음). 제목(##), 굵게(**), 목록(-/1.), 간단 표(|)만 지원.
// dangerouslySetInnerHTML 을 쓰지 않고 React 노드로 렌더해 XSS 위험을 피한다.
import { Fragment } from "react";
import styles from "./Markdown.module.css";

// 인라인 **굵게** 처리
function inline(text: string, keyBase: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**"))
      return <strong key={`${keyBase}-${i}`}>{p.slice(2, -2)}</strong>;
    return <Fragment key={`${keyBase}-${i}`}>{p}</Fragment>;
  });
}

export function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let list: string[] | null = null;
  let table: string[] | null = null;

  const flushList = () => {
    if (list) {
      blocks.push(
        <ul key={`ul-${blocks.length}`} className={styles.ul}>
          {list.map((li, i) => (
            <li key={i}>{inline(li, `li-${blocks.length}-${i}`)}</li>
          ))}
        </ul>
      );
      list = null;
    }
  };
  const flushTable = () => {
    if (table && table.length) {
      const rows = table
        .filter((r) => !/^\s*\|?[\s:|-]+\|?\s*$/.test(r)) // 구분선 제거
        .map((r) => r.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim()));
      blocks.push(
        <div key={`tb-${blocks.length}`} className={styles.tablewrap}>
          <table className={styles.table}>
            <tbody>
              {rows.map((cells, ri) => (
                <tr key={ri}>
                  {cells.map((c, ci) =>
                    ri === 0 ? (
                      <th key={ci}>{inline(c, `th-${ri}-${ci}`)}</th>
                    ) : (
                      <td key={ci}>{inline(c, `td-${ri}-${ci}`)}</td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      table = null;
    }
  };

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    if (/^\s*\|.*\|/.test(line)) {
      flushList();
      (table ||= []).push(line);
      return;
    }
    flushTable();
    if (!line.trim()) {
      flushList();
      return;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      flushList();
      const lvl = h[1].length;
      const cls = lvl <= 2 ? styles.h2 : styles.h3;
      blocks.push(
        <div key={`h-${idx}`} className={cls}>
          {inline(h[2], `h-${idx}`)}
        </div>
      );
      return;
    }
    const li = line.match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
    if (li) {
      (list ||= []).push(li[1]);
      return;
    }
    flushList();
    blocks.push(
      <p key={`p-${idx}`} className={styles.p}>
        {inline(line, `p-${idx}`)}
      </p>
    );
  });
  flushList();
  flushTable();

  return <div className={styles.md}>{blocks}</div>;
}
