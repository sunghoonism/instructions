# 강의 아카이브

교육 과정 개요 · 회차별 커리큘럼 · 강의자료(PPT) · 수업 노트를 한곳에 모아두는 사이트입니다.
과정 개요와 수업 노트는 공개하고, 강의자료 다운로드만 과정별 접근 코드로 보호합니다.

- **Astro + Tailwind** 정적 사이트
- **Cloudflare Workers + 정적 자산** 배포 — <https://instructions.sunghoonism.workers.dev>
- Worker가 `/dl/*` 자료 요청마다 접근 코드를 검사 (Cloudflare Pages 어댑터도 함께 포함)

---

## 목차

1. [빠르게 시작하기](#빠르게-시작하기)
2. [콘텐츠 구조](#콘텐츠-구조)
3. [새 교육 과정 추가하기](#새-교육-과정-추가하기)
4. [강의자료 올리기](#강의자료-올리기)
5. [수업 노트 쓰기](#수업-노트-쓰기)
6. [강의 슬라이드 만들기](#강의-슬라이드-만들기)
7. [접근 코드 구조](#접근-코드-구조)
8. [배포 (Cloudflare Workers)](#배포-cloudflare-workers)
9. [자주 하는 작업 정리](#자주-하는-작업-정리)

---

## 빠르게 시작하기

```bash
npm install
npm run dev        # http://localhost:4321 — 글 쓰고 디자인 볼 때
```

`npm run dev` 는 Astro 개발 서버만 띄웁니다. **잠금 해제 기능은 동작하지 않습니다.**
접근 코드까지 확인하려면 Cloudflare 런타임이 필요합니다.

```bash
cp .dev.vars.example .dev.vars   # 최초 1회, 값을 채워 넣으세요
npm run cf:dev                   # http://localhost:8788 — 빌드 + Worker 포함 실행
```

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 (빠름, Functions 없음) |
| `npm run build` | `dist/` 정적 빌드 |
| `npm run cf:dev` | 빌드 후 Workers 런타임으로 실행 (잠금 해제 테스트) |
| `npm run deploy` | 빌드 후 Cloudflare에 배포 |
| `npm run pages:dev` | Pages 런타임으로 실행 (Pages에 배포할 때만) |
| `npm run check` | 타입·콘텐츠 스키마 검사 |
| `npm run new:course` | 새 과정 뼈대 생성 |
| `npm run slides:pdf` | `public/dl` 의 pptx → pdf 변환 |
| `npm run gen:code` | 접근 코드 / AUTH_SECRET 생성 |
| `node scripts/slides/build.mjs` | 9월 과정 강의 슬라이드 생성 |

---

## 콘텐츠 구조

콘텐츠는 **과정(Course) → 회차(Session) → 자료·글** 3계층입니다.

```
src/content/
├─ courses/
│  ├─ 2026-08-dc-it-infra.md              ← 과정 개요
│  └─ 2026-09-dc-server-network.md
├─ sessions/
│  ├─ 2026-08-dc-it-infra/
│  │  ├─ day1.md                          ← 회차 커리큘럼 + 자료 목록
│  │  └─ day2.md
│  └─ 2026-09-dc-server-network/
│     ├─ 01-computer-os.md ...
└─ posts/
   ├─ infra-evolution-to-cloud-native.md  ← 수업 노트(블로그 글)
   └─ 2026-09-day1-computer-system-and-os.md

public/dl/
└─ 2026-08-dc-it-infra/                   ← 실제 파일. 접근 코드로 보호됨
   ├─ 260806_데이터센터-IT인프라_1.pptx
   └─ 260806_데이터센터-IT인프라_1.pdf
```

**과정 슬러그**는 파일명이 그대로 URL이 됩니다. `연-월-주제` 형태를 권장합니다.
(`2026-08-dc-it-infra` → `/courses/2026-08-dc-it-infra/`)

소문자·숫자·하이픈만 사용하세요. 접근 코드 환경변수 이름이 이 슬러그에서 만들어집니다.

### 회차를 '일차'로 부를지 '모듈'로 부를지

과정 프런트매터의 `sessionUnit` 으로 정합니다.

- `day` — 화면에 "1일차, 2일차"로 표시 (8월 과정처럼 일자와 회차가 1:1일 때)
- `module` — "모듈 1, 모듈 2"로 표시 (9월 과정처럼 모듈 시수와 일정이 안 맞을 때)

---

## 새 교육 과정 추가하기

```bash
npm run new:course -- --slug 2027-03-k8s-advanced --title "쿠버네티스 심화" --sessions 4
```

만들어지는 것:

- `src/content/courses/<slug>.md` — 과정 개요 (프런트매터를 채우세요)
- `src/content/sessions/<slug>/01.md` … — 회차 파일
- `public/dl/<slug>/` — 자료를 넣을 폴더

실행하면 마지막에 이 과정에 등록할 **환경변수 이름과 추천 코드**를 알려줍니다.
그 값을 Cloudflare 대시보드에 등록하면 끝입니다.

옵션:

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| `--slug` | (필수) | URL이 되는 과정 식별자 |
| `--title` | 새 교육 과정 | 과정명 |
| `--sessions` | 1 | 만들 회차 파일 개수 |
| `--unit` | day | `day` 또는 `module` |

---

## 강의자료 올리기

**1. 파일을 넣습니다.**

```
public/dl/<과정슬러그>/파일명.pptx
```

> 파일명에 **공백을 넣지 마세요.** URL이 지저분해집니다. 하이픈이나 밑줄을 쓰세요.

**2. PDF 미리보기를 만듭니다.**

```bash
npm run slides:pdf
```

`public/dl` 아래 모든 `.pptx` 를 같은 위치에 `.pdf` 로 변환합니다.
설치된 PowerPoint를 COM으로 호출하므로 **Windows + PowerPoint** 가 필요합니다.
이미 최신 PDF가 있으면 건너뜁니다. 전부 다시 만들려면:

```bash
powershell -ExecutionPolicy Bypass -File scripts/pptx-to-pdf.ps1 -Force
```

**3. 회차 파일에 자료를 등록합니다.**

```yaml
materials:
  - label: 인프라 진화와 컨테이너 이해 (1일차 강의자료)
    file: 2026-08-dc-it-infra/260806_데이터센터-IT인프라_1.pptx   # 원본 다운로드
    preview: 2026-08-dc-it-infra/260806_데이터센터-IT인프라_1.pdf # 웹 미리보기
    kind: pptx        # pptx | pdf | zip | code | link
    size: 9.1 MB
    note: 전체 93장.
```

`file`, `preview` 경로는 **`public/dl/` 다음부터** 적습니다.

외부 링크(실습 저장소 등)를 걸 때는:

```yaml
  - label: 실습 코드 저장소
    kind: link
    href: https://github.com/...
```

> ⚠️ Cloudflare 정적 자산은 **파일 하나당 25 MiB** 제한이 있습니다.
> 그보다 큰 자료는 압축하거나, Cloudflare R2로 옮기는 것을 고려하세요.
> 현재 올라간 자료 중 가장 큰 것이 9.8MB이므로 아직 여유가 있습니다.

---

## 수업 노트 쓰기

`src/content/posts/` 에 마크다운 파일을 만듭니다. 파일명이 URL이 됩니다.

```yaml
---
title: 글 제목
summary: 목록과 검색 결과에 노출되는 두세 문장 요약
publishedAt: 2026-08-08
course: 2026-08-dc-it-infra                # 선택 — 과정 페이지에 연결됨
session: 2026-08-dc-it-infra/day1          # 선택 — 회차 페이지에 연결됨
tags: [클라우드 네이티브, 가상화]
draft: false                                # true면 배포 빌드에서 제외
---
```

- `##` 제목이 3개 이상이면 오른쪽에 **목차**가 자동으로 붙습니다
- 표는 자동으로 가로 스크롤 컨테이너에 감싸집니다 (한글 표가 페이지를 넘치지 않도록)
- 코드 블록은 언어를 적으면 문법 강조가 됩니다 (```` ```bash ````)
- `draft: true` 로 두면 `npm run dev` 에서는 보이고 배포 빌드에서는 빠집니다

---

## 강의 슬라이드 만들기

9월 과정 슬라이드는 **코드로 생성**합니다. 수업 노트를 원본으로 삼아
`scripts/slides/` 아래 일자별 모듈이 pptx를 만들고, 같은 코드에서 목차 문서도 함께 뽑습니다.

```bash
node scripts/slides/build.mjs        # 7일치 전체
node scripts/slides/build.mjs 3 4    # 특정 일차만
npm run slides:pdf                   # pptx → pdf 변환
```

만들어지는 것:

| 경로 | 내용 |
| --- | --- |
| `public/dl/2026-09-dc-server-network/*.pptx` | 강의자료 원본 |
| `docs/slides/2026-09-day<N>-목차.md` | 장별 제목 + 도식 목록 (자동 생성) |

### 구성

| 파일 | 역할 |
| --- | --- |
| `scripts/slides/theme.mjs` | 색·글꼴·레이아웃 헬퍼. 8월 자료와 같은 13.33×7.5인치, 네이비/블루, KoPub돋움체 |
| `scripts/slides/day1.mjs` … `day7.mjs` | 일자별 슬라이드 내용 |
| `scripts/slides/build.mjs` | 생성기 + 목차 추출 + 여백 검사 |

### 알아둘 것

- **모든 도식은 파워포인트 네이티브 도형**입니다. 이미지가 아니라서 열어서 색·글자·위치를
  그대로 편집할 수 있습니다. 사진이 필요하면 직접 넣으세요 (저작권 문제로 넣지 않았습니다).
- **글꼴은 KoPub돋움체**입니다. 8월 자료와 같은 글꼴이지만, 이 글꼴이 없는 PC에서 열면
  대체 글꼴로 바뀌어 줄바꿈이 달라질 수 있습니다.
- 빌드할 때 **아래 여백(푸터·쪽번호 자리)을 침범하는 요소를 자동으로 잡아 경고**합니다.
  경고가 뜨면 해당 슬라이드의 y 좌표를 조정하거나 내용을 줄이세요.
- 긴 설명은 슬라이드 대신 **발표자 노트**(`speak()`)에 넣었습니다. PowerPoint 발표자 보기에서 보입니다.

### 슬라이드를 고치고 싶을 때

pptx를 직접 열어 고쳐도 되고, `dayN.mjs` 를 고쳐 다시 생성해도 됩니다.
다시 생성하면 pptx가 덮어써지므로, **직접 편집한 내용은 사라집니다.**
계속 코드로 관리할지 이번 한 번만 생성하고 손으로 다듬을지 먼저 정하세요.

---

## 접근 코드 구조

### 동작 방식

```
수강생이 코드 입력
   → POST /api/unlock  (Worker가 환경변수의 코드와 대조)
   → 통과하면 HMAC 서명 쿠키 2개 발급
        lec_<과정슬러그>     HttpOnly — 실제 권한 (서버만 읽음)
        lecpub_<과정슬러그>  일반     — 화면 토글용 (권한 없음)
   → 이후 /dl/<과정슬러그>/... 요청마다 Worker가 서명을 검증
```

- 쿠키 유효기간은 **180일** 입니다 (`shared/auth.ts` 의 `MAX_AGE`)
- 과정마다 코드가 다르므로 8월 수강생이 9월 자료를 볼 수 없습니다
- 코드는 저장소가 아니라 **Cloudflare 환경변수**에만 있습니다

### 환경변수 이름 규칙

과정 슬러그를 대문자로 바꾸고 하이픈을 밑줄로 바꾼 뒤 `CODE_` 를 붙입니다.

| 과정 슬러그 | 환경변수 이름 |
| --- | --- |
| `2026-08-dc-it-infra` | `CODE_2026_08_DC_IT_INFRA` |
| `2026-09-dc-server-network` | `CODE_2026_09_DC_SERVER_NETWORK` |

이름이 헷갈리면 생성해서 확인하세요:

```bash
npm run gen:code -- 2026-09-dc-server-network
```

### 필요한 환경변수

| 이름 | 필수 | 설명 |
| --- | --- | --- |
| `AUTH_SECRET` | ✅ | 쿠키 서명 키. 충분히 긴 임의 문자열. **한 번 정하면 바꾸지 마세요** (바꾸면 모든 수강생이 다시 코드를 입력해야 합니다) |
| `CODE_<과정>` | 과정마다 | 그 과정의 접근 코드 |
| `PUBLIC_COURSES` | ❌ | 코드 없이 공개할 과정 슬러그를 쉼표로 나열 |

### 코드를 공개로 풀고 싶을 때

과정 프런트매터에서 `gated: false` 로 바꾸고, Cloudflare 환경변수 `PUBLIC_COURSES` 에
해당 슬러그를 추가합니다. **둘 다 해야** 화면과 서버가 함께 풀립니다.

### 알아둘 한계

- 코드는 수강생끼리 공유될 수 있습니다. 유출이 확인되면 환경변수 값만 바꾸면 즉시 차단됩니다
- 무차별 대입은 실패 시 지연으로 늦추고 있습니다. 코드는 **10자 이상, 추측 불가능하게** 두세요
  (`npm run gen:code` 가 만들어 주는 형식이면 충분합니다)
- **GitHub 저장소는 반드시 private 으로 두세요.** public이면 사이트 게이트와 무관하게
  GitHub에서 파일을 그대로 받아갈 수 있습니다

---

## 배포 (Cloudflare Workers)

이 사이트는 **Cloudflare Workers + 정적 자산(Static Assets)** 으로 배포됩니다.
운영 주소는 <https://instructions.sunghoonism.workers.dev> 입니다.

### 구조

정적 페이지는 Cloudflare가 직접 서빙하고, `/dl/*` 와 `/api/*` 만 Worker를 거칩니다.
`wrangler.jsonc` 의 `run_worker_first` 가 그 경계를 정합니다.

```jsonc
"assets": {
  "directory": "./dist",
  "binding": "ASSETS",
  "run_worker_first": ["/dl/*", "/api/*"]
}
```

> **이 설정을 지우면 자료 게이트가 무력화됩니다.**
> 기본 동작은 "정적 자산을 Worker보다 먼저 서빙"이라, `run_worker_first` 가 없으면
> `/dl/*` 파일이 접근 코드 검사 없이 그대로 나갑니다.

### 배포하기

```bash
npm run deploy          # 빌드 후 wrangler deploy
```

GitHub 저장소를 연결해 자동 배포(Workers Builds)를 쓴다면 빌드 명령은 `npm run build`,
배포 명령은 `npx wrangler deploy` 입니다.

**GitHub 저장소는 반드시 private 으로 두세요.** public이면 사이트 게이트와 무관하게
GitHub에서 강의자료를 그대로 받아갈 수 있습니다.

```bash
git init
git add .
git commit -m "강의 아카이브 초기 구성"
gh repo create instructions --private --source=. --push
```

### 환경변수 등록

Cloudflare 대시보드의 해당 Worker → **Settings → Variables and Secrets** 에서 추가합니다.
`AUTH_SECRET` 과 `CODE_*` 는 **Secret** 타입으로 등록하세요.

```bash
npm run gen:code                                # AUTH_SECRET 값 생성
npm run gen:code -- 2026-09-dc-server-network   # 과정별 코드 생성
```

CLI로도 등록할 수 있습니다.

```bash
npx wrangler secret put AUTH_SECRET
npx wrangler secret put CODE_2026_09_DC_SERVER_NETWORK
```

### 로컬에서 확인

```bash
cp .dev.vars.example .dev.vars   # 최초 1회
npm run cf:dev                   # http://localhost:8788
```

`.dev.vars` 는 커밋되지 않습니다.

### 사이트 주소

`astro.config.mjs` 의 `SITE` 값이 sitemap과 canonical URL에 쓰입니다.
커스텀 도메인을 붙이면 이 값도 함께 바꾸세요.

### Cloudflare Pages로 배포하는 경우

`functions/` 디렉터리에 Pages Functions 버전이 함께 들어 있습니다.
Pages 프로젝트로 배포하면 이쪽이 자동으로 쓰이고, `wrangler.jsonc` 와 `worker/` 는 무시됩니다.
두 어댑터 모두 `shared/auth.ts` 의 같은 검증 로직을 사용하므로 동작은 동일합니다.

```bash
npm run pages:dev       # Pages 런타임으로 로컬 확인
```

| 항목 | Workers (현재) | Pages |
| --- | --- | --- |
| 설정 파일 | `wrangler.jsonc` | `public/_routes.json` |
| 게이트 코드 | `worker/index.ts` | `functions/` |
| 공통 로직 | `shared/auth.ts` | `shared/auth.ts` |
| 로컬 실행 | `npm run cf:dev` | `npm run pages:dev` |

---

## 자주 하는 작업 정리

**교육이 새로 잡혔을 때**

```bash
npm run new:course -- --slug 2027-01-새주제 --title "과정명" --sessions 5
# → 과정/회차 마크다운 채우기
# → Cloudflare에 CODE_ 환경변수 등록
# → 커밋 & 푸시 (자동 배포)
```

**교육이 끝나서 자료를 올릴 때**

```bash
cp 강의자료.pptx public/dl/<과정슬러그>/
npm run slides:pdf
# → 회차 파일 materials: 에 등록
# → 과정 파일 status: completed 로 변경
# → 커밋 & 푸시
```

**수업 내용을 글로 정리할 때**

```bash
# src/content/posts/새-글.md 작성 → 커밋 & 푸시
```

**수강생에게 안내할 문구 예시**

> 강의자료는 아래 주소에서 받으실 수 있습니다.
> https://<사이트주소>/courses/<과정슬러그>/#materials
> 접근 코드: `<코드>`
> 코드는 한 번만 입력하면 같은 브라우저에서 계속 유지됩니다.
