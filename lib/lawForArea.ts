// 영역(area) → 적용 법령 파생 (설계서 §11.2).
// 영역.ismsp.items 의 통제코드 → ISMSP_LAW_MAP 조항을 법령별로 묶고(중복 합침),
// LAW_REGISTRY 정의 순서로 정렬. areaMap.laws 를 직접 쓰지 않고 통제항목까지 추적.
import { itemsForArea } from "@/lib/normalize";
import { ISMSP_LAW_MAP } from "@/lib/data/lawMapping";
import { LAW_REGISTRY, type LawEntry, type LawId } from "@/lib/data/lawRegistry";

export interface AreaLaw {
  law: LawEntry;
  articles: string[];
}

// 조문 딥링크 생성 (law.go.kr 공식 약식 링크). 예: https://www.law.go.kr/법령/개인정보보호법/제29조
// - 명칭은 공백 제거, 법/시행령은 /법령/, 고시·규정·세칙은 /행정규칙/
// - 조항 문자열에서 첫 "제N조(의N)"을 추출. 못 찾으면(별표 등) 법령 전체로.
// - 버전핀(발령번호)은 쓰지 않는다 → 개정돼도 안 깨지고 항상 현행 조문으로 이동.
export function articleUrl(law: LawEntry, article: string): string {
  const host = "https://www.law.go.kr";
  const kindPath = law.kind === "법령" || law.kind === "시행령" ? "법령" : "행정규칙";
  const name = law.name.replace(/\s+/g, "");
  const m = article.match(/제\d+조(?:의\d+)?/);
  return m ? `${host}/${kindPath}/${name}/${m[0]}` : `${host}/${kindPath}/${name}`;
}

// 통제번호 목록 → 적용 법령(법령별 조항 dedupe, 레지스트리 순서 정렬).
export function lawsForCodes(codes: string[]): AreaLaw[] {
  const byLaw: Partial<Record<LawId, Set<string>>> = {};

  for (const code of codes) {
    const refs = ISMSP_LAW_MAP[code];
    if (!refs) continue;
    for (const { lawId, article } of refs) {
      if (!byLaw[lawId]) byLaw[lawId] = new Set();
      // 추출 시 " / " 로 합쳐둔 조항을 분해해 dedupe
      article.split(" / ").forEach((a) => {
        const t = a.trim();
        if (t) byLaw[lawId]!.add(t);
      });
    }
  }

  return (Object.keys(LAW_REGISTRY) as LawId[])
    .filter((id) => byLaw[id])
    .map((id) => ({ law: LAW_REGISTRY[id], articles: Array.from(byLaw[id]!) }));
}

// 영역(area) → 적용 법령 (영역의 통제항목들을 거쳐 파생). 트랙1에서 쓰던 함수.
export function lawsForArea(area: string): AreaLaw[] {
  return lawsForCodes(itemsForArea(area).map((it) => it.code));
}

// 통제번호 1개 → 적용 법령. 트랙2(관리체계) 항목별 매핑용.
export function lawsForCode(code: string): AreaLaw[] {
  return lawsForCodes([code]);
}
