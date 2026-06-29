"use client";

// 기능 가동: 고정 4종 업로드. 넣은 문서에 해당하는 기능만 갱신한다.
//  - ① 위험평가보고서(.xlsx) → 위험평가(트랙1) 대시보드
//  - ② 수준평가보고서(.xlsx) → 수준평가(트랙2) 진단 점수 (+ ①함께면 관리적 위험 161)
//  - ③ 위험평가결과보고서(.docx) → AI 서술 근거
//  - ④ 개선과제정의서(.docx) → 문서 안의 과제표를 구조화 → 개선·이행 표 + AI 개선 로드맵 근거
// AI API 키는 필수다. 키가 없으면 가동 버튼이 막힌다.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useRiskData } from "@/context/RiskDataContext";
import { loadDocs } from "@/lib/loadData";
import { parseActionPlanFile } from "@/lib/parseActionPlan";
import UploadSlot from "./UploadSlot";
import styles from "./RelationUpload.module.css";

export default function RelationUpload() {
  const { setRiskRows, setAssessment, setRelation, setActionPlan, setResultDoc, setAiAutoRun, aiKey, setAiKey } =
    useRiskData();
  const router = useRouter();
  const [riskFile, setRiskFile] = useState<File | null>(null);
  const [levelFile, setLevelFile] = useState<File | null>(null);
  const [resultFile, setResultFile] = useState<File | null>(null);
  const [actionFile, setActionFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const hasKey = aiKey.trim().length > 0;
  // 4개 문서 + 키 모두 있어야 가동
  const allFiles = !!riskFile && !!levelFile && !!resultFile && !!actionFile;

  // .docx → 텍스트 추출(브라우저에서만). AI 입력으로 반영.
  async function readDocx(file: File): Promise<string> {
    const mammoth = (await import("mammoth")).default;
    const buf = await file.arrayBuffer();
    const { value } = await mammoth.extractRawText({ arrayBuffer: buf });
    return (value || "").trim();
  }

  async function start() {
    // 4개 문서 + AI API 키 모두 필수 — 하나라도 없으면 가동하지 않는다.
    if (!allFiles || !hasKey || busy) return;
    setBusy(true);
    setErr("");
    try {
      // 엑셀: 넣은 것만 파싱해 해당 부분만 갱신
      if (riskFile || levelFile) {
        const docs = await loadDocs({ riskFile, levelFile });
        if (docs.rows) setRiskRows(docs.rows, riskFile!.name);
        if (docs.assessment) setAssessment(docs.assessment);
        if (docs.relation) setRelation(docs.relation);
      }
      // ③ 위험평가결과보고서(.docx) → AI 서술 근거
      if (resultFile) setResultDoc(await readDocx(resultFile));
      // ④ 개선과제정의서(.docx) → 문서 안의 과제표 구조화(개선·이행 화면 + AI 근거)
      if (actionFile) {
        const ap = await parseActionPlanFile(actionFile);
        if (!ap)
          throw new Error(
            "개선과제정의서(.docx)에서 개선과제 표를 찾지 못했습니다(과제·우선순위·담당 등 칼럼이 있는 표 필요)."
          );
        setActionPlan(ap);
      }
      // 경영진 보고서를 여기서부터 자동 생성(요약 페이지에서 가동 버튼 안 눌러도 됨)
      setAiAutoRun(true);
      // 넣은 문서에 맞는 화면으로 이동
      router.push(riskFile ? "/dashboard" : levelFile ? "/diagnostic" : "/summary");
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <b>기능 가동 — 문서 업로드</b>
        <span>
          문서 4개와 AI API 키를 모두 올려야 가동됩니다. 위험평가→대시보드, 수준평가→진단 점수(관리적
          위험 161 포함), 위험평가결과보고서(.docx)→AI 서술 근거, 개선과제정의서(.docx)→개선·이행 표.
          파일·키는 브라우저에서만 처리(서버 전송 없음).
        </span>
      </div>

      <div className={styles.slots} style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
        <UploadSlot
          title="① 위험평가보고서"
          hint="자산취약점 시트 · 클릭/드래그 (.xlsx)"
          file={riskFile}
          onPick={setRiskFile}
          onClear={() => setRiskFile(null)}
        />
        <UploadSlot
          title="② 수준평가보고서"
          hint="GAP 진단(Y/P/N/N·A) · 클릭/드래그 (.xlsx)"
          file={levelFile}
          onPick={setLevelFile}
          onClear={() => setLevelFile(null)}
        />
        <UploadSlot
          title="③ 위험평가결과보고서"
          hint="AI 요약 서술 근거 · 클릭/드래그 (.docx)"
          file={resultFile}
          onPick={setResultFile}
          onClear={() => setResultFile(null)}
          accept=".docx"
        />
        <UploadSlot
          title="④ 개선과제정의서"
          hint="개선·이행 표 + AI 근거 · 클릭/드래그 (.docx)"
          file={actionFile}
          onPick={setActionFile}
          onClear={() => setActionFile(null)}
          accept=".docx"
        />
      </div>

      <div className={styles.keyrow}>
        <label className={styles.keylabel}>
          AI API 키 <span>(필수 — 키가 없으면 기능이 가동되지 않습니다)</span>
        </label>
        <input
          className={styles.key}
          type="password"
          placeholder="sk-or-v1-... (OpenRouter API 키 / 브라우저 메모리에만 보관)"
          value={aiKey}
          onChange={(e) => setAiKey(e.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      {(!allFiles || !hasKey) && (
        <div className={styles.note} style={{ marginTop: 6 }}>
          ※ <b>문서 4개와 AI API 키</b>를 모두 입력해야 기능이 가동됩니다.
        </div>
      )}
      {err && <div className={styles.err}>파싱 오류: {err}</div>}

      <div className={styles.actions}>
        <button
          className={styles.start}
          type="button"
          disabled={!allFiles || !hasKey || busy}
          onClick={start}
        >
          {busy
            ? "가동 중…"
            : !allFiles
              ? "문서 4개를 모두 올려주세요"
              : !hasKey
                ? "AI API 키를 입력해주세요"
                : "기능 가동 →"}
        </button>
        <span className={styles.note}>
          엑셀은 서버 전송 없이 브라우저에서 파싱, 키는 AI 호출 시에만 중계됩니다.
        </span>
      </div>
    </div>
  );
}
