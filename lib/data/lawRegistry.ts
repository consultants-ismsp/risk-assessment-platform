// 법령 레지스트리 (설계서 §11.1 표 그대로). ISMS-P 범위의 10종만.
// 신용정보 3종·소방 1종은 제외(설계서 §11.1).
// 시행일·URL 은 권위 자료(설계서)를 그대로 옮김 — 임의 변경 금지.

export type LawKind = "법령" | "시행령" | "고시" | "세칙";

export type LawId =
  | "pipa"
  | "pipa-enf"
  | "efta"
  | "efta-enf"
  | "net"
  | "net-enf"
  | "finre"
  | "safety"
  | "efs-reg"
  | "std-pipa"
  | "fin-outsourcing"
  | "pipa-method"
  | "efs-rule";

export interface LawEntry {
  id: LawId;
  name: string;
  kind: LawKind;
  parentId?: LawId; // 시행령은 부모 법 id
  effectiveDate: string; // "2025.10.02"
  url: string; // law.go.kr 경로(법령 전체)
  // 조문 딥링크용 발령(공포)번호. 있으면 .../(발령번호,시행일)/제N조 형태로 생성.
  // (법령마다 달라 알고 있는 것만 채운다. 없으면 .../제N조 폴백.)
  decree?: string;
}

const BASE = "https://www.law.go.kr";
// 법/시행령 → /법령/{명}, 고시·규정·세칙 → /행정규칙/{명}
const lawUrl = (name: string) => `${BASE}/법령/${name}`;
const ruleUrl = (name: string) => `${BASE}/행정규칙/${name}`;

export const LAW_REGISTRY: Record<LawId, LawEntry> = {
  // 4대 법령(+시행령)
  pipa: {
    id: "pipa",
    name: "개인정보보호법",
    kind: "법령",
    effectiveDate: "2025.10.02",
    url: lawUrl("개인정보보호법"),
  },
  "pipa-enf": {
    id: "pipa-enf",
    name: "개인정보보호법 시행령",
    kind: "시행령",
    parentId: "pipa",
    effectiveDate: "2026.05.19",
    url: lawUrl("개인정보보호법 시행령"),
  },
  efta: {
    id: "efta",
    name: "전자금융거래법",
    kind: "법령",
    effectiveDate: "2025.12.16",
    url: lawUrl("전자금융거래법"),
  },
  "efta-enf": {
    id: "efta-enf",
    name: "전자금융거래법 시행령",
    kind: "시행령",
    parentId: "efta",
    effectiveDate: "2026.04.28",
    url: lawUrl("전자금융거래법 시행령"),
  },
  net: {
    id: "net",
    name: "정보통신망 이용촉진 및 정보보호 등에 관한 법률",
    kind: "법령",
    effectiveDate: "2025.10.01",
    url: lawUrl("정보통신망 이용촉진 및 정보보호 등에 관한 법률"),
  },
  "net-enf": {
    id: "net-enf",
    name: "정보통신망 이용촉진 및 정보보호 등에 관한 법률 시행령",
    kind: "시행령",
    parentId: "net",
    effectiveDate: "2026.03.24",
    url: lawUrl("정보통신망 이용촉진 및 정보보호 등에 관한 법률 시행령"),
  },
  finre: {
    id: "finre",
    name: "금융실명거래 및 비밀보장에 관한 법률",
    kind: "법령",
    effectiveDate: "2025.04.01",
    url: lawUrl("금융실명거래 및 비밀보장에 관한 법률"),
  },

  // 5대 고시
  safety: {
    id: "safety",
    name: "개인정보의 안전성 확보조치 기준",
    kind: "고시",
    effectiveDate: "2025.10.31",
    url: ruleUrl("개인정보의 안전성 확보조치 기준"),
    decree: "2025-9",
  },
  "efs-reg": {
    id: "efs-reg",
    name: "전자금융감독규정",
    kind: "고시",
    effectiveDate: "2026.02.13",
    url: ruleUrl("전자금융감독규정"),
  },
  "std-pipa": {
    id: "std-pipa",
    name: "표준 개인정보보호지침",
    kind: "고시",
    effectiveDate: "2025.04.11",
    url: ruleUrl("표준 개인정보보호지침"),
  },
  "fin-outsourcing": {
    id: "fin-outsourcing",
    name: "금융회사의 정보처리 업무 위탁에 관한 규정",
    kind: "고시",
    effectiveDate: "2021.03.25",
    url: ruleUrl("금융회사의 정보처리 업무 위탁에 관한 규정"),
  },
  "pipa-method": {
    id: "pipa-method",
    name: "개인정보 처리 방법에 관한 고시",
    kind: "고시",
    effectiveDate: "2025.04.11",
    url: ruleUrl("개인정보 처리 방법에 관한 고시"),
  },

  // 1대 세칙
  "efs-rule": {
    id: "efs-rule",
    name: "전자금융감독규정 시행세칙",
    kind: "세칙",
    effectiveDate: "2026.04.20",
    url: ruleUrl("전자금융감독규정 시행세칙"),
  },
};
