# ISMS-P AI 시각화 대시보드 — 브릿지X

ISMS-P 보안컨설팅 산출물(위험평가·수준평가·결과보고서·개선과제정의서)을 올리면
**위험평가 대시보드 · 수준평가 진단점수 · 관리적 위험 · 개선·이행 과제 · AI 경영진 요약**까지
한 화면 흐름으로 보여주는 **Next.js 14 + React 18 + TypeScript** 사내용 대시보드입니다.

> **처리 원칙**: 엑셀·docx **파싱·렌더링은 전부 브라우저(클라이언트)**에서 일어나고, 파일은 서버로 가지 않습니다.
> **DB·로그인 없음**(데이터는 브라우저 메모리/로컬스토리지에만), **외부 CDN 없음**(망분리 대비 번들 포함).
> 저장소에는 코드만 포함하며, 실제 고객 산출물·내부 문서는 `.gitignore`로 제외됩니다.

## 주요 기능

좌측 상위 5메뉴로 구성됩니다.

| 메뉴 | 경로 | 내용 |
|---|---|---|
| 종합 | `/summary` | AI 경영진 요약(합산 KPI + 표준 보고 양식, **DOCX 내보내기**) |
| 수준평가 | `/diagnostic` | ISMS-P 관리체계 진단점수·도메인 보안수준·레이더 + **관리적 위험**(평가값 우선순위 순) |
| 위험평가 | `/dashboard` | 자산취약점 위험도(SV·등급) KPI·차트·히트맵·표·상세 드로어 (SV 높은 순 기본 정렬) |
| 개선·이행 | `/improvement` | 개선과제정의서 내 과제표를 직접 표시(과제·우선순위·담당·일정 등) |
| 근거 | `/reference` | 금융권 ISMS-P 점검항목 399 + 10대 법령 라이브러리 |

- 산출물 인식은 **파일명·시트명이 아니라 내용·구조**(헤더 키워드·세부번호 패턴·칼럼 위치)로 합니다. 고객사가 달라도 같은 ISMS-P 흐름의 산출물이면 동작합니다.
- **두 트랙** — 위험평가(자산취약점) / 수준평가(관리체계). 법령·점검항목 근거는 관리체계 트랙과 근거 메뉴에서 다룹니다.

## 스택 / 버전

| 항목 | 버전 |
|---|---|
| Node | **18.17 ~ 18.x** (검증: 18.20.8) |
| Next.js | 14 (App Router) |
| React | 18 |
| TypeScript | 5.x |
| 차트 | chart.js + react-chartjs-2 |
| 파서 | xlsx(SheetJS) · mammoth(docx) |
| DOCX 생성 | jszip |
| 스타일 | CSS Modules + 전역 CSS 변수 |
| LLM | OpenRouter(OpenAI 호환), 기본 모델 `anthropic/claude-sonnet-4.6` |
| 포트 | 3500 |

## 환경변수 / AI 키

챗봇 레포(`.env`에 키 보관)와 달리, 이 앱은 **키를 화면에서 직접 입력**합니다.

- API 키는 **브라우저 메모리에만** 보관됩니다(`.env`·DB 없음).
- 요약 생성 시에만 서버 `POST /api/ai`로 보내져 **그 요청 동안만 OpenRouter 중계**에 쓰이고, 저장·로그하지 않습니다.
- `NEXT_PUBLIC_` 접두사는 쓰지 않습니다.

```
모델: anthropic/claude-sonnet-4.6   (OpenRouter 경유)
키 입력: 홈 "기능 가동" 화면에서 직접 입력
```

## 셋업 & 실행

```bash
npm install
npm run dev          # 개발 서버 → http://localhost:3500
npm run build        # 프로덕션 빌드(next build)
npm start            # 프로덕션 실행 → next start -H 0.0.0.0 -p 3500 (LAN 전체 바인딩)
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

## 프로젝트 구조

> 라우트 기준 개략 구조 — 실제 폴더(`lib/`·`components/` 등)에 맞게 보완하세요.

```
app/
  summary/page.tsx          # 종합 — AI 경영진 요약 + DOCX 내보내기
  diagnostic/page.tsx       # 수준평가 — 진단점수·보안수준·관리적 위험
  dashboard/page.tsx        # 위험평가 — 위험도 KPI·차트·히트맵·표
  improvement/page.tsx      # 개선·이행 — 과제표
  reference/page.tsx        # 근거 — 점검항목·법령
  api/
    ai/route.ts             # AI 요약 중계(키는 요청 시에만 사용, 저장 안 함)
  globals.css               # 디자인 토큰 + 스타일
next.config.mjs             # 보안 헤더(CSP 등)
```

## 입력 산출물 (홈 "기능 가동"에서 4종 + AI 키)

| 슬롯 | 파일 | 반영 화면 |
|---|---|---|
| ① 위험평가보고서 | `.xlsx` | 위험평가 대시보드 |
| ② 수준평가보고서 | `.xlsx` | 수준평가 진단점수 (+① 함께면 관리적 위험) |
| ③ 위험평가결과보고서 | `.docx` | AI 요약 서술 근거 |
| ④ 개선과제정의서 | `.docx` | 개선·이행 표 + AI 개선 로드맵 근거 |

문서 4종과 AI 키가 모두 있어야 가동됩니다.

## 동작 흐름

```
① 보고서 업로드(엑셀·docx 4종 + AI 키)
      → ② AI 자동 종합(대시보드·경영진 보고서 작성)
            → ③ 결과 활용(차트·히트맵·DOCX 보고서·법령 근거)
```

## 보안

- 보안 헤더(CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy)는 `next.config.mjs`에서 항상 적용됩니다.
- 엑셀·docx 파싱은 브라우저에서만 처리되어 서버로 전송되지 않습니다.
- AI 키는 요약 생성 시에만 서버(`/api/ai`)를 거쳐 OpenRouter로 중계되며, 저장·로그하지 않습니다.
- IP 제한·접속 인증·HTTPS가 필요하면 앞단에 리버스 프록시(Caddy/nginx)를 두는 것을 권장합니다.

## 검증 포인트

- 문서 4종·키가 다 없으면 "기능 가동" 버튼이 비활성/안내되는지.
- 파일 업로드 시 **네트워크 탭에서 파일이 서버로 안 올라가는지**(브라우저 파싱 확인).
- AI 요약 생성 시에만 `/api/ai`가 호출되고, 클라이언트 요청에 **키가 저장/노출되지 않는지**.
- 위험평가 SV 높은 순 정렬, 수준평가 관리적 위험이 ①+② 둘 다 있을 때만 뜨는지.
- `npm run build` 통과.
