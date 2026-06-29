// 개선과제정의서(.docx) 내 과제표를 직접 표시. 파싱한 headers/rows 를 실제 칼럼 그대로 렌더한다.
// 관련 통제/점검항목 칼럼의 코드(예 1.1.1)는 근거 페이지로 이동(있으면).
import Link from "next/link";
import type { ActionPlanResult } from "@/lib/parseActionPlan";

const CODE_RE = /^\d+(?:\.\d+)+/; // 세부번호/통제번호 패턴

export default function ActionPlanTable({ ap }: { ap: ActionPlanResult }) {
  const ctrl = ap.roleIdx.control;
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            {ap.headers.map((h, i) => (
              <th key={i}>{h || `열 ${i + 1}`}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ap.rows.map((r, ri) => (
            <tr key={ri}>
              {ap.headers.map((_, ci) => {
                const v = r[ci] ?? "";
                // 통제/점검항목 칼럼이고 코드로 시작하면 근거(점검항목)로 이동
                if (ci === ctrl && ctrl >= 0) {
                  const m = v.match(CODE_RE);
                  if (m)
                    return (
                      <td key={ci}>
                        <Link className="chk" href={`/reference#chk-${m[0]}`} title="점검항목 근거 보기">
                          {v}
                        </Link>
                      </td>
                    );
                }
                return <td key={ci}>{v}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
