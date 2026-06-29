# ISMS-P AI 시각화 대시보드

ISMS-P 보안컨설팅 산출물(위험평가·수준평가·결과보고서·개선과제정의서)을 올리면
**위험평가 대시보드 · 수준평가 진단점수 · 관리적 위험 · 개선·이행 과제 · AI 경영진 요약**까지
한 화면 흐름으로 보여주는 **Next.js 14 + React 18 + TypeScript** 사내용 대시보드입니다.

- 엑셀·docx **파싱·렌더링은 전부 브라우저(클라이언트)**에서 일어납니다. 파일은 서버로 전송되지 않습니다.
- **DB·로그인 없음.** 업로드 데이터는 브라우저 메모리/로컬스토리지에만 둡니다.
- **외부 CDN 없음**(chart.js·xlsx 등은 번들에 포함 — 망분리 환경 대비).
- 산출물 인식은 **파일명·시트명이 아니라 내용·구조**(헤더 키워드·세부번호 패턴·칼럼 위치)로 합니다.
  고객사가 달라도 같은 ISMS-P 컨설팅 흐름의 산출물이면 동작합니다.

> 이 저장소에는 순수 프로젝트 코드만 포함됩니다. 실제 고객 산출물·원본 레퍼런스·내부 작업 문서는
> `.gitignore`로 제외됩니다.

## 기능 (상위 5메뉴)

| 메뉴 | 경로 | 내용 |
|---|---|---|
| 종합 | `/summary` | AI 경영진 요약(합산 KPI + 표준 보고 양식, **DOCX 내보내기**) |
| 수준평가 | `/diagnostic` | ISMS-P 관리체계 진단점수·도메인 보안수준·레이더 + **관리적 위험**(평가값 우선순위 순) |
| 위험평가 | `/dashboard` | 자산취약점 위험도(SV·등급) KPI·차트·히트맵·표·상세 드로어 (SV 높은 순 기본 정렬) |
| 개선·이행 | `/improvement` | 개선과제정의서 내 과제표를 직접 표시(과제·우선순위·담당·일정 등) |
| 근거 | `/reference` | 금융권 ISMS-P 점검항목 399 + 10대 법령 라이브러리 |

**두 트랙** — 위험평가(자산취약점) / 수준평가(관리체계). 법령·점검항목 근거는 관리체계 트랙과 근거 메뉴에서 다룹니다.

## 입력 산출물 (홈 "기능 가동"에서 4종 + AI 키)

| 슬롯 | 파일 | 반영 화면 |
|---|---|---|
| ① 위험평가보고서 | `.xlsx` | 위험평가 대시보드 |
| ② 수준평가보고서 | `.xlsx` | 수준평가 진단점수 (+① 함께면 관리적 위험) |
| ③ 위험평가결과보고서 | `.docx` | AI 요약 서술 근거 |
| ④ 개선과제정의서 | `.docx` | 개선·이행 표 + AI 개선 로드맵 근거 |

- **AI API 키(OpenRouter)** 입력이 필요합니다. 문서 4종과 키가 모두 있어야 가동됩니다.

## AI 경영진 요약

- 모델: OpenRouter 경유 `anthropic/claude-sonnet-4.6`.
- **API 키는 화면에서 입력**하며 브라우저 메모리에만 보관됩니다. 서버(`/api/ai`)는 받은 키를
  **그 요청에서만 사용해 중계**하고 저장·로그하지 않습니다.
- 결과는 화면 표시 + **DOCX 내보내기**(PDF 내보내기는 없음).

## 요구사항

- Node.js **18.17 ~ 18.x** (검증: 18.20.8)

## 설치 & 개발

```bash
npm install
npm run dev          # http://localhost:3500
```

## 빌드 & 실행 (사내 서버)

```bash
npm run build        # next build
npm start            # next start -H 0.0.0.0 -p 3500  → LAN 전체에 바인딩
```

### 같은 사내망의 다른 PC에서 접속
1. 서버 PC의 LAN IP 확인: `ipconfig getifaddr en0` (macOS)
2. 다른 PC 브라우저에서 `http://<서버IP>:3500` 접속
3. 첫 실행 시 방화벽이 "들어오는 연결 허용?"을 물으면 **허용**

### 포트 변경
```bash
npx next start -H 0.0.0.0 -p 8080
```

### 터미널을 닫아도 계속 띄우기 (pm2)
```bash
npm i -g pm2
pm2 start npm --name isms-dashboard -- start
pm2 save && pm2 startup   # 안내되는 명령 1줄을 추가 실행하면 재부팅 자동실행
```

## 보안

- 보안 헤더(CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy)는
  `next.config.mjs` 에서 항상 적용됩니다.
- 엑셀·docx 파싱과 AI 키는 모두 브라우저에서만 처리되며 서버로 전송·저장되지 않습니다.
- IP 제한·접속 인증·HTTPS 가 필요하면 앞단에 리버스 프록시(Caddy/nginx)를 두는 것을 권장합니다.

## 스택

Next.js 14 (App Router) · React 18 · TypeScript · chart.js + react-chartjs-2 ·
xlsx(SheetJS) · mammoth(docx) · jszip(DOCX 생성) · CSS Modules + 전역 CSS 변수.
