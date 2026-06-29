"use client";

// 개선계획은 '개선·이행'(/improvement)으로 이동. 기존 링크·북마크 호환용 리다이렉트.
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RoadmapRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/improvement");
  }, [router]);
  return (
    <div className="wrap">
      <div className="drop">
        <h2>개선·이행 페이지로 이동합니다</h2>
        <p>
          <a href="/improvement">개선·이행</a> 페이지로 이동합니다…
        </p>
      </div>
    </div>
  );
}
