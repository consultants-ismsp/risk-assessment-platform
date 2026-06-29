/** @type {import('next').NextConfig} */

// 사내(망분리) 도구용 보안 헤더.
// - 외부 통신 0: chart.js/xlsx 는 번들에 포함되므로 connect/script 모두 'self'.
// - upgrade-insecure-requests 는 넣지 않는다(사내 평문 http 대비).
const isDev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  // Next 하이드레이션 인라인 스크립트 때문에 'unsafe-inline' 필요. 개발모드는 HMR 위해 'unsafe-eval' 추가.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
