// 개선과제정의서(.docx) 파서. 문서 안의 표(Word table)를 내용 기반으로 찾아
// 개선과제 종합표를 구조화한다. 결과는 개선·이행 화면 표시 + AI 개선 로드맵 근거로 쓴다.
// (mammoth 로 docx→HTML 변환 후 표를 파싱. 기존 수치 로직과 무관한 신규 파서.)

export interface ActionPlanResult {
  headers: string[]; // 열 제목 그대로(표 표시용)
  rows: string[][]; // 각 행 셀(headers 길이에 맞춤)
  roleIdx: {
    // 주요 칼럼 위치(없으면 -1) — AI 요약·항목 연결에 사용
    task: number; // 개선과제명
    priority: number; // 우선순위
    schedule: number; // 일정/기한
    owner: number; // 담당
    control: number; // 관련 통제/점검항목
  };
}

// 과제표 판별용 키워드(개선/이행과제 종합표 칼럼명 조각)
const HINTS = [
  "과제", "개선", "조치", "대책", "우선", "일정", "기한", "완료", "예정",
  "담당", "부서", "통제", "점검", "항목", "위험", "현황", "시기", "트랙", "자산",
];

const norm = (v: unknown): string => String(v ?? "").replace(/\s+/g, " ").trim();
const compact = (s: string) => s.replace(/\s/g, "");

// 헤더 셀 중 키워드를 포함한 칼럼 수(과제표일수록 높다)
function hintCells(headers: string[]): number {
  return headers.filter((h) => {
    const s = compact(h);
    return s && HINTS.some((x) => s.includes(x));
  }).length;
}

// 헤더 목록에서 조건에 맞는 칼럼 위치 찾기(제외어 우선)
function findIdx(headers: string[], preds: string[], exclude: string[] = []): number {
  return headers.findIndex((h) => {
    const s = compact(h);
    if (!s) return false;
    if (exclude.some((e) => s.includes(e))) return false;
    return preds.some((p) => s.includes(p));
  });
}

function cellsOf(tr: HTMLTableRowElement): string[] {
  return Array.from(tr.querySelectorAll("th,td")).map((c) => norm(c.textContent));
}

// docx→HTML 의 여러 표 중 '과제표'(헤더 키워드가 가장 많은 표)를 골라 구조화한다.
export function parseActionPlanHtml(html: string): ActionPlanResult | null {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const tables = Array.from(doc.querySelectorAll("table"));

  let bestRows: HTMLTableRowElement[] | null = null;
  let bestScore = -1;
  let bestCount = 0;
  for (const tbl of tables) {
    const trs = Array.from(tbl.querySelectorAll("tr")) as HTMLTableRowElement[];
    if (trs.length < 2) continue;
    const head = cellsOf(trs[0]);
    if (head.filter(Boolean).length < 2) continue;
    const score = hintCells(head);
    if (score < 2) continue; // 과제표로 보기 어려움
    const dataRows = trs.length - 1;
    if (score > bestScore || (score === bestScore && dataRows > bestCount)) {
      bestRows = trs;
      bestScore = score;
      bestCount = dataRows;
    }
  }
  if (!bestRows) return null;

  // 헤더(뒤쪽 빈 칸 제거)
  const rawHeaders = cellsOf(bestRows[0]);
  let last = rawHeaders.length - 1;
  while (last >= 0 && !rawHeaders[last]) last--;
  const headers = rawHeaders.slice(0, last + 1);

  const rows: string[][] = [];
  for (let i = 1; i < bestRows.length; i++) {
    const c = cellsOf(bestRows[i]);
    const cells = headers.map((_, j) => c[j] ?? "");
    if (cells.every((x) => !x)) continue;
    rows.push(cells);
  }
  if (!rows.length) return null;

  const roleIdx = {
    task: findIdx(headers, ["개선과제", "이행과제", "과제명", "과제", "조치사항", "개선", "조치", "대책"], ["우선", "통제", "번호", "id"]),
    priority: findIdx(headers, ["우선순위", "우선", "중요도", "등급"]),
    schedule: findIdx(headers, ["일정", "기한", "완료", "예정", "시기", "조치시기"]),
    owner: findIdx(headers, ["담당", "부서", "책임"]),
    control: findIdx(headers, ["통제", "점검항목", "관련항목", "통제번호", "항목번호"]),
  };

  return { headers, rows, roleIdx };
}

export async function parseActionPlanFile(file: File): Promise<ActionPlanResult | null> {
  const mammoth = (await import("mammoth")).default;
  const arrayBuffer = await file.arrayBuffer();
  const { value: html } = await mammoth.convertToHtml({ arrayBuffer });
  return parseActionPlanHtml(html);
}

// AI 프롬프트용 간단 표 텍스트로 직렬화
export function actionPlanToText(ap: ActionPlanResult, maxRows = 80): string {
  const head = ap.headers.join(" | ");
  const sep = ap.headers.map(() => "---").join(" | ");
  const body = ap.rows
    .slice(0, maxRows)
    .map((r) => r.join(" | "))
    .join("\n");
  const more = ap.rows.length > maxRows ? `\n…외 ${ap.rows.length - maxRows}건` : "";
  return `${head}\n${sep}\n${body}${more}`;
}
