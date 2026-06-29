"use client";

// 두 트랙 종합 경영진 보고서(AI). 자산취약점 위험 + ISMS-P 진단(+관리적 위험)을 합쳐
// 입력한 API 키로 '고정된 표준 양식'의 보고서를 생성한다(결과 일정). 결과는 DOCX 로 내보낸다.
// (PDF 내보내기는 여백 깨짐 문제로 제거 — 결과는 화면 표시 + DOCX.)
// 기능 가동에서 위험평가결과보고서·개선과제정의서(.docx)를 넣었으면 그 내용을 반영한다.
import { useEffect, useState } from "react";
import { useRiskData } from "@/context/RiskDataContext";
import { buildReportPayload } from "@/lib/aiReportPayload";
import { actionPlanToText } from "@/lib/parseActionPlan";
import { exportMarkdownToDocx } from "@/lib/exportDocx";
import { Markdown } from "./Markdown";
import styles from "./AiPanel.module.css";

export default function AiReport() {
  const {
    data,
    assessment,
    relation,
    aiKey,
    setAiKey,
    actionPlan,
    resultDoc,
    aiAutoRun,
    setAiAutoRun,
    aiReport: out, // 생성 보고서는 컨텍스트에 보관(페이지 이동·새로고침에도 유지)
    setAiReport: setOut,
  } = useRiskData();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [exporting, setExporting] = useState(false);

  const hasKey = aiKey.trim().length > 0;
  const hasLevel = !!assessment;
  const hasAction = !!actionPlan && actionPlan.rows.length > 0;
  const hasResult = resultDoc.trim().length > 0;

  async function run() {
    if (!hasKey || busy) return;
    setBusy(true);
    setErr("");
    try {
      const payload = buildReportPayload(data, assessment, relation);
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          apiKey: aiKey.trim(),
          kind: "exec",
          payload,
          findings: hasResult ? resultDoc : undefined,
          actionPlan: hasAction ? actionPlanToText(actionPlan!) : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || `오류 (${res.status})`);
      setOut(json.text || "(빈 응답)");
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  // 결과를 DOCX(마크다운→OOXML) 로 내보낸다.
  async function onExport() {
    if (exporting || !out) return;
    setExporting(true);
    setErr("");
    try {
      await exportMarkdownToDocx(out, "경영진_종합_보고서.docx", "AI 종합 경영진 보고서");
    } catch (e) {
      setErr("내보내기 실패: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setExporting(false);
    }
  }

  // 기능 가동에서 키와 함께 올렸으면(aiAutoRun) 이 페이지에 들어온 즉시 1회 자동 생성한다.
  useEffect(() => {
    if (aiAutoRun && hasKey && (data.length > 0 || assessment) && !out && !busy) {
      setAiAutoRun(false);
      run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiAutoRun, hasKey, data.length, assessment]);

  return (
    <div className={`card ${styles.panel}`}>
      <div className={styles.head}>
        <b>AI 종합 경영진 보고서</b>
        <span>
          자산취약점 위험{hasLevel ? " + ISMS-P 진단" : ""}
          {relation ? " + 관리적 위험" : ""}을 합쳐 <b>입력하신 API 키로 생성형 AI</b>가{" "}
          <b>표준 경영진 보고 양식</b>의 보고서를 작성합니다(결과 일정). 키는 브라우저 메모리에만 두고
          이 요청에만 사용하며, 서버에 저장·기록하지 않습니다(호출만 중계).
        </span>
      </div>

      <div className={styles.note} style={{ marginTop: 8, marginBottom: 4 }}>
        {hasResult || hasAction ? (
          <>
            ✓ 기능 가동에서 올린{" "}
            <b>
              {[hasResult && "위험평가결과보고서", hasAction && "개선과제정의서"]
                .filter(Boolean)
                .join(" · ")}
            </b>
            를 근거로 반영합니다.
          </>
        ) : (
          <>
            ※ 기능 가동에서 <b>위험평가결과보고서·개선과제정의서(.docx)</b>를 함께 올리면 컨설턴트의
            서술·Top 위험·개선 로드맵을 근거로 더 정확하게 작성합니다.
          </>
        )}
      </div>

      <div className={styles.keyrow}>
        <input
          className={styles.key}
          type="password"
          placeholder="sk-or-v1-... (OpenRouter API 키)"
          value={aiKey}
          onChange={(e) => setAiKey(e.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
        {hasKey && (
          <button className={styles.clear} type="button" onClick={() => setAiKey("")}>
            키 지우기
          </button>
        )}
      </div>

      <div className={styles.btns}>
        <button className={styles.gen} type="button" disabled={!hasKey || busy} onClick={run}>
          {busy ? "생성 중…" : "종합 보고서 생성"}
        </button>
        {!hasKey && <span className={styles.note}>먼저 API 키를 입력하세요.</span>}
      </div>

      {err && <div className={styles.err}>{err}</div>}

      {out && (
        <div className={styles.result}>
          <div className={styles.resultHead}>
            <span>종합 경영진 보고서</span>
            <div className={styles.exportBtns}>
              <button className={styles.copy} type="button" disabled={exporting} onClick={onExport}>
                {exporting ? "DOCX 생성 중…" : "DOCX 내보내기"}
              </button>
            </div>
          </div>
          <div className={styles.reportBody}>
            <Markdown text={out} />
          </div>
        </div>
      )}
    </div>
  );
}
