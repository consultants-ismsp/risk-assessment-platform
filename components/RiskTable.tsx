"use client";

// 결과 표(트랙1: 자산취약점 위험도만). 정렬 토글, 행 hover, 행 클릭 → 상세 드로어.
// 법령·점검항목 근거는 트랙2(관리체계)·근거 메뉴에서만 다룬다(여기엔 없음).
import type { RiskRow } from "@/lib/types";

interface Props {
  rows: RiskRow[];
  sortKey: keyof RiskRow;
  sortDir: number;
  onSort: (k: keyof RiskRow) => void;
  onSelect: (row: RiskRow) => void;
}

function trunc(s: unknown, n: number): string {
  const str = String(s || "");
  return str.length > n ? str.slice(0, n) + "…" : str;
}

// 정렬 가능한 헤더 셀
function Th({
  label,
  k,
  onSort,
}: {
  label: React.ReactNode;
  k?: keyof RiskRow;
  onSort: (k: keyof RiskRow) => void;
}) {
  return <th onClick={k ? () => onSort(k) : undefined}>{label}</th>;
}

export default function RiskTable({ rows, onSort, onSelect }: Props) {
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            <Th label="NO" k="no" onSort={onSort} />
            <Th label="자산그룹" k="assetGroup" onSort={onSort} />
            <Th label="Hostname" k="host" onSort={onSort} />
            <Th label="진단영역" k="area" onSort={onSort} />
            <Th label="항목코드" k="code" onSort={onSort} />
            <Th label="진단항목" onSort={onSort} />
            <Th
              label={
                <>
                  취약점
                  <br />
                  위험도
                </>
              }
              k="vuln"
              onSort={onSort}
            />
            <Th label="위협" k="threatCode" onSort={onSort} />
            <Th label="위협도" k="threatScore" onSort={onSort} />
            <Th label="SV" k="sv" onSort={onSort} />
            <Th label="등급" k="grade" onSort={onSort} />
          </tr>
        </thead>
        <tbody>
          {rows.map((d, i) => (
            <tr key={`${d.code}-${d.host}-${i}`} onClick={() => onSelect(d)}>
              <td>{d.no ?? i + 1}</td>
              <td>{d.assetGroup}</td>
              <td>{d.host}</td>
              <td>{d.area}</td>
              <td>{d.code}</td>
              <td title={d.item}>{trunc(d.item, 24)}</td>
              <td style={{ textAlign: "center" }}>{d.vuln ?? ""}</td>
              <td>{d.threatCode}</td>
              <td style={{ textAlign: "center" }}>{d.threatScore ?? ""}</td>
              <td className="sv" style={{ textAlign: "center" }}>
                {d.sv ?? ""}
              </td>
              <td>
                <span className={`g ${d.grade}`}>{d.grade}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
