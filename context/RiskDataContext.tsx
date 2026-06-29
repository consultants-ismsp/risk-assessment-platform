"use client";

// 업로드 결과를 페이지 간 공유 + localStorage 자동 보관.
// 문서별로 해당 부분만 갱신할 수 있게 세분화 setter 를 제공한다.
//  - 위험평가(자산취약점) → data (대시보드)
//  - 수준평가(GAP 399)   → assessment (진단 점수)
//  - 두 보고서 조인       → relation (관리적 위험 161)
//  - 개선과제정의서.docx  → actionPlan (문서 내 과제표 구조화 · 개선·이행 표 + AI 입력, 메모리)
//  - 위험평가결과보고서.docx → resultDoc (AI 서술 근거, 메모리)
import { createContext, useContext, useEffect, useState } from "react";
import type { RiskRow } from "@/lib/types";
import type { AssessmentResult } from "@/lib/parseAssessment";
import type { RelationResult } from "@/lib/buildRelation";
import type { ActionPlanResult } from "@/lib/parseActionPlan";

interface RiskDataValue {
  data: RiskRow[];
  label: string;
  assessment: AssessmentResult | null;
  relation: RelationResult | null;
  aiKey: string; // OpenRouter API 키 — 메모리에만
  actionPlan: ActionPlanResult | null; // 개선과제정의서(.xlsx) 구조화 — 메모리에만
  resultDoc: string; // 위험평가결과보고서 텍스트 — 메모리에만
  aiAutoRun: boolean; // 기능 가동에서 키와 함께 올리면 경영진 보고서를 자동 생성
  aiReport: string; // 생성된 종합 보고서(마크다운) — 페이지 이동·새로고침에도 유지
  setRiskRows: (rows: RiskRow[], label: string) => void;
  setAssessment: (asm: AssessmentResult | null) => void;
  setRelation: (rel: RelationResult | null) => void;
  setAiKey: (key: string) => void;
  setActionPlan: (ap: ActionPlanResult | null) => void;
  setResultDoc: (text: string) => void;
  setAiAutoRun: (v: boolean) => void;
  setAiReport: (text: string) => void;
  clear: () => void;
}

const RiskDataContext = createContext<RiskDataValue | null>(null);
// 캐시 버전(.v2): 진단 점수 산출 로직이 바뀌어 옛 캐시는 무효. 키를 바꿔 자동 무효화한다.
const STORE_KEY = "rookies2.riskData.v2";
const STORE_KEY_REL = "rookies2.relation.v2";
const OLD_KEYS = ["rookies2.riskData", "rookies2.relation"];

export function RiskDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<RiskRow[]>([]);
  const [label, setLabel] = useState("");
  const [assessment, setAssessment] = useState<AssessmentResult | null>(null);
  const [relation, setRelation] = useState<RelationResult | null>(null);
  const [aiKey, setAiKey] = useState(""); // 메모리에만(새로고침 시 사라짐)
  const [actionPlan, setActionPlan] = useState<ActionPlanResult | null>(null); // 메모리에만
  const [resultDoc, setResultDoc] = useState(""); // 메모리에만
  const [aiAutoRun, setAiAutoRun] = useState(false); // 메모리에만
  const [aiReport, setAiReport] = useState(""); // 데이터와 함께 localStorage 에 보관
  const [hydrated, setHydrated] = useState(false);

  // 마운트 시 복원 (옛 버전 캐시 제거)
  useEffect(() => {
    try {
      OLD_KEYS.forEach((k) => localStorage.removeItem(k));
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s?.data)) {
          setData(s.data);
          setLabel(typeof s.label === "string" ? s.label : "");
          setAssessment(s.assessment ?? null);
          if (typeof s.aiReport === "string") setAiReport(s.aiReport);
        }
      }
      const rr = localStorage.getItem(STORE_KEY_REL);
      if (rr) {
        const r = JSON.parse(rr);
        if (r?.summary) setRelation(r);
      }
    } catch {
      // 무시
    }
    setHydrated(true);
  }, []);

  // 영속화(복원 이후에만) — data/label/assessment/aiReport 묶음
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (data.length || assessment)
        localStorage.setItem(STORE_KEY, JSON.stringify({ data, label, assessment, aiReport }));
      else localStorage.removeItem(STORE_KEY);
    } catch {
      // 무시
    }
  }, [hydrated, data, label, assessment, aiReport]);

  // 영속화 — relation
  useEffect(() => {
    if (!hydrated) return;
    try {
      if (relation) localStorage.setItem(STORE_KEY_REL, JSON.stringify(relation));
      else localStorage.removeItem(STORE_KEY_REL);
    } catch {
      // 무시
    }
  }, [hydrated, relation]);

  function setRiskRows(rows: RiskRow[], lbl: string) {
    setData(rows);
    setLabel(lbl);
  }

  function clear() {
    setData([]);
    setLabel("");
    setAssessment(null);
    setRelation(null);
    setAiKey("");
    setActionPlan(null);
    setResultDoc("");
    setAiAutoRun(false);
    setAiReport("");
  }

  return (
    <RiskDataContext.Provider
      value={{
        data,
        label,
        assessment,
        relation,
        aiKey,
        actionPlan,
        resultDoc,
        aiAutoRun,
        aiReport,
        setRiskRows,
        setAssessment,
        setRelation,
        setAiKey,
        setActionPlan,
        setResultDoc,
        setAiAutoRun,
        setAiReport,
        clear,
      }}
    >
      {children}
    </RiskDataContext.Provider>
  );
}

export function useRiskData(): RiskDataValue {
  const ctx = useContext(RiskDataContext);
  if (!ctx) throw new Error("useRiskData 는 RiskDataProvider 안에서만 사용할 수 있다.");
  return ctx;
}
