// AI 중계 라우트(서버는 "중계만"). 브라우저가 보낸 OpenRouter API 키를 그 요청에서만 써서
// OpenRouter(OpenAI 호환) 를 통해 Claude Sonnet 4.6 을 호출하고 결과 텍스트만 돌려준다.
// 키는 저장·로그하지 않는다.
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// OpenRouter 의 Claude Sonnet 4.6 모델 슬러그(다른 모델로 바꾸려면 이 상수만 수정).
const MODEL = "anthropic/claude-sonnet-4.6";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

type Kind = "exec";

const SYSTEM =
  "당신은 ISMS-P(금융권 399) 인증 심사와 정보보호 컨설팅 경력을 가진 전문가입니다. " +
  "추측으로 수치를 지어내지 말고 주어진 데이터에 근거해 한국어로 간결하고 실무적으로 작성하세요. " +
  "마크다운(제목 ##, 굵게 **, 목록 -, 필요 시 표)을 사용하세요.";

// 두 트랙 종합 경영진 보고서 — 고정된 표준 양식(결과 일정).
// findings(위험평가결과보고서) = 수치·Top 리스크의 권위 있는 출처(서술 근거),
// actionPlan(개선과제정의서) = 4번 개선 로드맵 근거.
function userPrompt(payload: unknown, actionPlan?: string, findings?: string): string {
  const data = "```json\n" + JSON.stringify(payload, null, 2) + "\n```";
  const fd = (findings || "").trim();
  const fdBlock = fd
    ? "\n\n아래 [위험평가 결과보고서] 는 컨설턴트가 작성한 결과 내러티브로, 수치·핵심(Top) 위험의 " +
      "권위 있는 출처입니다. 2·3번 섹션은 이 문서의 통계·주요 위험을 우선 근거로 서술하세요.\n" +
      "[위험평가 결과보고서]\n```\n" +
      fd.slice(0, 14000) +
      "\n```\n"
    : "";
  const ap = (actionPlan || "").trim();
  const apBlock = ap
    ? "\n\n아래 [개선과제정의서] 는 컨설팅사가 정의한 개선 과제 문서입니다. " +
      "4번 섹션은 이 내용을 근거로 핵심 개선과제를 요약·정리하세요(없는 과제는 지어내지 말 것).\n" +
      "[개선과제정의서]\n```\n" +
      ap.slice(0, 12000) +
      "\n```\n"
    : "";
  return (
    "아래 JSON 은 한 기업의 정보보호 진단 결과로, 두 트랙으로 구성됩니다.\n" +
    "- asset: 자산취약점 기반 위험평가(취약점 SV·등급 높음/보통/낮음, 자산그룹·진단영역 집중도)\n" +
    "- level: ISMS-P 관리체계 수준평가(보안수준 %, 양호/미흡/취약/N·A, 분야별 보안수준, 취약 분야)\n" +
    "- relation: (있으면) 수준평가 미흡·취약 항목과 위험평가 취약점의 연계\n\n" +
    data +
    fdBlock +
    apBlock +
    "\n\n다음 [표준 양식] 의 섹션 구조·제목·순서를 항상 그대로 사용해 경영진 종합 보고서를 작성하세요. " +
    "수치는 위 JSON·결과보고서에 있는 값만 인용하고 직접 재계산하지 마세요. " +
    "없는 트랙(null)·없는 내용은 해당 항목에 '해당 데이터 없음' 으로 표기하세요.\n" +
    "[표준 양식]\n" +
    "## 1. 종합 평가 개요\n(평가 범위와 총 위험 규모·보안수준을 2~3문장으로 종합)\n" +
    "## 2. 위험 현황 요약\n(자산취약점: 등급 분포·취약 집중 / ISMS-P: 양호·미흡·취약·N·A·취약 분야)\n" +
    "## 3. 핵심 위험 및 시사점\n(두 트랙 종합 우선순위 3~5개 불릿)\n" +
    "## 4. 개선과제 / 개선 방향\n(개선과제정의서가 있으면 그 핵심 과제 요약, 없으면 개선 방향 제언)\n" +
    "## 5. 경영진 권고\n(의사결정 관점의 권고 2~3문장)"
  );
}

export async function POST(req: Request) {
  let body: { apiKey?: string; kind?: Kind; payload?: unknown; actionPlan?: string; findings?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const apiKey = (body.apiKey || "").trim();
  if (!apiKey) return NextResponse.json({ error: "API 키가 없습니다." }, { status: 400 });
  if (body.kind !== "exec")
    return NextResponse.json({ error: "잘못된 요청 종류입니다." }, { status: 400 });
  if (!body.payload)
    return NextResponse.json({ error: "분석 데이터가 없습니다." }, { status: 400 });

  try {
    const upstream = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`, // 받은 키를 이 요청에서만 사용(저장·로그 안 함)
        "X-Title": "ISMS-P Risk Assessment Platform", // OpenRouter 앱 식별(선택, ASCII 만)
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2048,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: userPrompt(body.payload, body.actionPlan, body.findings) },
        ],
      }),
    });

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => "");
      let msg = `OpenRouter API 오류 (${upstream.status})`;
      if (upstream.status === 401) msg = "API 키가 유효하지 않습니다(OpenRouter 키 확인).";
      else if (upstream.status === 402) msg = "OpenRouter 크레딧이 부족합니다.";
      else if (upstream.status === 404) msg = "모델을 찾을 수 없습니다(모델 슬러그 확인).";
      else if (upstream.status === 429) msg = "요청 한도를 초과했습니다. 잠시 후 다시 시도하세요.";
      return NextResponse.json({ error: msg, detail: detail.slice(0, 300) }, { status: 502 });
    }

    const json = await upstream.json();
    const text: string = (json?.choices?.[0]?.message?.content || "").trim();
    return NextResponse.json({ text });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: "AI 호출 실패: " + msg }, { status: 500 });
  }
}
