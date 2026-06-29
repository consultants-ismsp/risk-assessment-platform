"use client";

// 01 위험평가 대시보드. 데이터 없으면 업로드 안내, 있으면 KPI/차트/히트맵/표/드로어.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRiskData } from "@/context/RiskDataContext";
import { currentRows } from "@/lib/filterSort";
import UploadDropzone from "@/components/UploadDropzone";
import Banner from "@/components/Banner";
import KpiCards from "@/components/KpiCards";
import Filters from "@/components/Filters";
import RiskTable from "@/components/RiskTable";
import DetailDrawer from "@/components/DetailDrawer";
import GradeDonut from "@/components/charts/GradeDonut";
import SvHist from "@/components/charts/SvHist";
import AssetStack from "@/components/charts/AssetStack";
import AreaBar from "@/components/charts/AreaBar";
import ThreatBar from "@/components/charts/ThreatBar";
import Heatmap from "@/components/charts/Heatmap";
import ChartFrame from "@/components/charts/ChartFrame";
import type { RiskRow } from "@/lib/types";

export default function DashboardPage() {
  const { data, label } = useRiskData();

  // 필터/정렬 상태 (원본 전역 gradeOn/sortKey/sortDir + DOM 입력 대응)
  const [gradeOn, setGradeOn] = useState<Record<string, number>>({ 높음: 1, 보통: 1, 낮음: 1 });
  const [assetGroup, setAssetGroup] = useState("");
  const [area, setArea] = useState("");
  const [query, setQuery] = useState("");
  // 기본 정렬: SV(위험도) 높은 순 = 우선순위. (헤더 클릭으로 다른 기준 정렬 가능)
  const [sortKey, setSortKey] = useState<keyof RiskRow>("sv");
  const [sortDir, setSortDir] = useState(-1);
  const [selected, setSelected] = useState<RiskRow | null>(null);

  const rows = useMemo(
    () => currentRows(data, { query, assetGroup, area, gradeOn, sortKey, sortDir }),
    [data, query, assetGroup, area, gradeOn, sortKey, sortDir]
  );

  // 드로어 이전/다음용: 현재 선택 행의 필터된 목록 내 위치
  const selIdx = selected ? rows.indexOf(selected) : -1;

  function toggleGrade(g: string) {
    setGradeOn((prev) => ({ ...prev, [g]: prev[g] ? 0 : 1 }));
  }
  function onSort(k: keyof RiskRow) {
    if (sortKey === k) setSortDir((d) => -d);
    else {
      setSortKey(k);
      setSortDir(1);
    }
  }

  // 차트 클릭 → 필터 연동
  function pickGrade(g: string) {
    setGradeOn({ 높음: g === "높음" ? 1 : 0, 보통: g === "보통" ? 1 : 0, 낮음: g === "낮음" ? 1 : 0 });
  }
  function resetFilters() {
    setGradeOn({ 높음: 1, 보통: 1, 낮음: 1 });
    setAssetGroup("");
    setArea("");
    setQuery("");
    setSortKey("sv");
    setSortDir(-1);
  }

  // 기본형태에서 벗어났는지(필터/정렬/등급칩 중 하나라도 비기본)
  const filtersActive =
    assetGroup !== "" ||
    area !== "" ||
    query !== "" ||
    sortKey !== "sv" ||
    sortDir !== -1 ||
    !(gradeOn.높음 && gradeOn.보통 && gradeOn.낮음);

  // 필터 상태를 URL 쿼리에 저장/복원 (링크 공유·새로고침 유지)
  const urlReady = useRef(false);
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const g = sp.get("grades");
    if (g) {
      const on = g.split(",");
      setGradeOn({
        높음: on.includes("높음") ? 1 : 0,
        보통: on.includes("보통") ? 1 : 0,
        낮음: on.includes("낮음") ? 1 : 0,
      });
    }
    const a = sp.get("asset");
    if (a) setAssetGroup(a);
    const ar = sp.get("area");
    if (ar) setArea(ar);
    const q = sp.get("q");
    if (q) setQuery(q);
    const s = sp.get("sort");
    if (s) {
      const [k, d] = s.split(":");
      if (k) {
        setSortKey(k as keyof RiskRow);
        setSortDir(d === "-1" ? -1 : 1);
      }
    }
    urlReady.current = true;
  }, []);
  useEffect(() => {
    if (!urlReady.current) return;
    const sp = new URLSearchParams();
    const onGrades = ["높음", "보통", "낮음"].filter((g) => gradeOn[g]);
    if (onGrades.length < 3) sp.set("grades", onGrades.join(","));
    if (assetGroup) sp.set("asset", assetGroup);
    if (area) sp.set("area", area);
    if (query) sp.set("q", query);
    if (sortKey !== "sv" || sortDir !== -1) sp.set("sort", `${sortKey}:${sortDir}`);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [gradeOn, assetGroup, area, query, sortKey, sortDir]);

  return (
    <div className="wrap">
      <div className="sech">
        <i />
        <b>위험평가</b>
        <span className="track t1">자산취약점</span>
      </div>

      {data.length === 0 ? (
        <UploadDropzone />
      ) : (
        <>
          {filtersActive && (
            <div
              className="no-print"
              style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}
            >
              <button
                className="chip on"
                type="button"
                onClick={resetFilters}
                title="필터·정렬을 모두 해제하고 기본형태로"
              >
                ↺ 기본형태로
              </button>
            </div>
          )}

          <Banner data={data} label={label} />
          <KpiCards data={data} />

          <div className="grid">
            <div className="card">
              <h3>위험등급 분포</h3>
              <ChartFrame name="위험등급분포">
                <GradeDonut data={data} onPick={pickGrade} />
              </ChartFrame>
            </div>
            <div className="card">
              <h3>위험도(SV) 분포 곡선</h3>
              <ChartFrame name="SV분포곡선">
                <SvHist data={data} />
              </ChartFrame>
            </div>
            <div className="card">
              <h3>자산그룹별 등급 구성</h3>
              <ChartFrame name="자산그룹별등급">
                <AssetStack data={data} onPick={setAssetGroup} />
              </ChartFrame>
            </div>
          </div>

          <div className="grid2">
            <div className="card">
              <h3>진단영역별 위험 건수</h3>
              <ChartFrame name="진단영역별건수">
                <AreaBar rows={rows} onPick={setArea} />
              </ChartFrame>
            </div>
            <div className="card">
              <h3>위협코드별 위험 건수</h3>
              <ChartFrame name="위협코드별건수">
                <ThreatBar rows={rows} onPick={setQuery} />
              </ChartFrame>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <h3>진단영역 × 자산그룹 취약 건수 집중도 (히트맵)</h3>
            <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 10 }}>
              색이 진할수록 해당 진단영역·자산그룹에 취약 건수가 집중됨. 동일 통제 영역(계정 관리·패치
              관리 등)에 다수 자산의 취약이 반복 분포함을 한눈에 확인함.
            </div>
            <div style={{ overflow: "auto" }}>
              <Heatmap
                rows={rows}
                onPick={(a, g) => {
                  setArea(a);
                  setAssetGroup(g);
                }}
              />
            </div>
          </div>

          <Filters
            data={data}
            gradeOn={gradeOn}
            onToggleGrade={toggleGrade}
            assetGroup={assetGroup}
            onAssetGroup={setAssetGroup}
            area={area}
            onArea={setArea}
            query={query}
            onQuery={setQuery}
            onReset={resetFilters}
            shownCount={rows.length}
            totalCount={data.length}
          />

          <RiskTable
            rows={rows}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={onSort}
            onSelect={setSelected}
          />

          <div className="foot">
            근거 출처:{" "}
            <a href="https://www.law.go.kr" target="_blank" rel="noreferrer">
              국가법령정보센터(law.go.kr)
            </a>{" "}
            적용 법령 10종(4대 법령 · 5대 고시 · 1대 세칙, 시행일 최신 반영) · 금융보안원 「금융권에
            적합한 ISMS-P 인증기준 점검항목(2023.12)」 · 점검항목 근거는{" "}
            <b>[02 금융권 점검항목 근거]</b> 페이지에서 확인함
          </div>

          <DetailDrawer
            row={selected}
            onClose={() => setSelected(null)}
            onPrev={() => selIdx > 0 && setSelected(rows[selIdx - 1])}
            onNext={() => selIdx >= 0 && selIdx < rows.length - 1 && setSelected(rows[selIdx + 1])}
            hasPrev={selIdx > 0}
            hasNext={selIdx >= 0 && selIdx < rows.length - 1}
            position={selIdx >= 0 ? `${selIdx + 1} / ${rows.length}` : ""}
          />
        </>
      )}
    </div>
  );
}
