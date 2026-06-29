// 법령 역매핑 (통제 → 법령의 반대): 각 법령이 어떤 통제번호에서 인용되는지 집계.
import { LAW_REGISTRY, type LawEntry, type LawId } from "@/lib/data/lawRegistry";
import { ISMSP_LAW_MAP } from "@/lib/data/lawMapping";

export interface LawControl {
  code: string; // 통제번호 (예 "2.5.1")
  articles: string[]; // 그 통제에서 인용된 조항(분해)
}
export interface LawControls {
  law: LawEntry;
  controls: LawControl[];
}

export function lawReverseMap(): LawControls[] {
  const byLaw: Partial<Record<LawId, LawControl[]>> = {};
  for (const [code, refs] of Object.entries(ISMSP_LAW_MAP)) {
    for (const { lawId, article } of refs) {
      if (!byLaw[lawId]) byLaw[lawId] = [];
      byLaw[lawId]!.push({
        code,
        articles: article.split(" / ").map((s) => s.trim()).filter(Boolean),
      });
    }
  }
  // 레지스트리 정의 순서, 통제번호는 자연 정렬
  return (Object.keys(LAW_REGISTRY) as LawId[])
    .filter((id) => byLaw[id])
    .map((id) => ({
      law: LAW_REGISTRY[id],
      controls: byLaw[id]!.slice().sort((a, b) =>
        a.code.localeCompare(b.code, "ko", { numeric: true })
      ),
    }));
}
