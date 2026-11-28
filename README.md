# Portfolio 2026 — 가로형 영상 갤러리

React · TypeScript · Vite · GSAP/ScrollTrigger 기반. 기존 마지막 페이지의 배경색 `#e9e8e1`, 텍스트색 `#1b1b19`, DM Sans/Noto Sans KR 폰트를 유지합니다.
현재 콘텐츠는 7개의 무채색 빈 프레임과 명시적인 임시 텍스트뿐입니다. 영상/이미지/완성된 소개 문구를 포함하지 않습니다.

## 실행

Node.js 20.19+ 또는 22.12+ 환경에서:

```sh
npm install
npm run dev
```

프로덕션 빌드: `npm run build`. 빌드 확인: `npm run preview`.

## 영상 추가 — 코드 수정 불필요

아래 폴더에 파일을 추가하세요. 번호는 두 자리, 확장자는 소문자로 사용합니다.

```text
public/videos/
  01.mp4
  02.mp4
  03.mp4
  04.mp4
  05.mp4
  06.mp4
  07.mp4
```

개발 중에는 파일 추가/삭제를 감지하여 자동 연결합니다. 배포된 사이트는 파일을 추가한 뒤 `npm run build` 후 다시 배포해야 합니다. 이미 배포된 정적 서버가 로컬 폴더의 변경을 직접 읽을 수는 없습니다.

`vite.config.ts`에서 존재하는 영상과 썸네일만 자동 탐색하여 `video-manifest.json`을 만듭니다. 파일이 없는 번호는 미디어 요청 자체를 하지 않아 빈 프레임이 유지됩니다. 잘못된 형식/재생 실패도 빈 프레임으로 조용히 대체합니다.

- 영상만 추가: 로드된 첫 프레임을 썸네일로 사용합니다. Safari 호환을 위해 0.01초 지점으로 탐색합니다.
- 별도 썸네일: 같은 폴더에 `01.webp`, `01.jpg`, `01.png` 중 하나를 추가하세요. 우선순위는 WebP → JPG → PNG.
- 다른 썸네일 URL: `src/data.ts` 작품 객체에 `thumbnail`을 지정할 수 있습니다.
- 권장 영상: H.264 MP4 / yuv420p / AAC / faststart / 16:9. 미리보기는 호버 시 음소거 루프로 재생됩니다.
- 상세 화면은 같은 영상 DOM을 계속 사용하며 기본 재생 컨트롤(재생·정지·음량·탐색·전체 화면)을 제공합니다. 브라우저가 사운드 자동재생을 막으면 직접 재생하세요.
- 모션 감소 설정을 켜면 호버 자동재생을 끕니다. 상세 영상은 사용자가 직접 열어 재생할 수 있습니다.

## 텍스트/제작 정보 변경

모든 내용은 **`src/data.ts`** 한 곳에서 관리합니다.

| 데이터 | 위치 |
| --- | --- |
| 작품명, 카테고리 | `projects`의 `title`, `category` |
| 설명, 역할, 프로그램, 기여도 | `overview`, `role`, `tools`, `contribution` |
| 길이, 제작 연도 | `duration`, `year` |
| 디자이너 이름/자기소개 | `siteCopy.intro` |
| 가장자리 4개 위치의 문구 | `siteCopy.edges` |
| Q&A 질문 3개와 답변 | `siteCopy.qa.items`의 `question`, `answer` |
| BACK, INFO 문구 | `siteCopy.back`, `siteCopy.info` |

초기 배열은 동일한 임시 값을 사용합니다. 작품마다 다른 값을 넣으려면 다음처럼 배열을 직접 작성하세요. `id`는 영상 파일명과 일치시킵니다.

```ts
export const projects: Project[] = [
  { id: '01', title: 'PROJECT TITLE', category: 'CATEGORY',
    overview: 'OVERVIEW TEXT', role: 'ROLE TEXT', tools: 'TOOLS TEXT',
    contribution: 'CONTRIBUTION TEXT', duration: 'DURATION', year: 'YEAR' },
  // 같은 형식으로 02~07 추가
];
```

가장자리 텍스트의 위치는 `src/style.css`의 `.top-left`, `.top-center`, `.top-right`, `.bottom-left`, `.bottom-center`, `.bottom-right`에서 변경합니다. 전체 바깥 여백은 `--edge-x`, `--edge-y`, 프레임 간격은 `--gap`, 프레임 너비는 `--frame-width`입니다.

## 인터랙션

- 첫 화면: 이름과 소개 자리만 표시. 네이티브 세로 스크롤로 소개가 사라지고 갤러리가 등장합니다.
- WORKS: 갤러리로 이동. 왼쪽 위 이름: 인트로로 이동.
- 7개 16:9 프레임: 가운데 높이를 고정한 가로 한 줄. 작은 화면에서는 좌우로 탐색합니다.
- 호버/키보드 포커스: 너비·높이가 2배로 확대되고 양옆 프레임은 실제 레이아웃 안에서 이동합니다. 겹치지 않습니다.
- 마우스 좌우 드래그 / 모바일 가로 스와이프: 이동량에 맞춰 갤러리를 탐색합니다. 드래그와 클릭은 7px 임계값으로 구분합니다.
- 클릭/Enter: **실제 프레임 DOM과 영상 요소를 유지**하며 현재 위치에서 뷰포트 전체로 연속 확장합니다.
- INFO: 8개 제작 정보 표시/숨김. BACK 또는 Esc: 현재 갤러리 위치로 축소 복귀합니다.
- Tab, Shift+Tab, Enter, 좌우 화살표, Home/End 탐색. 상세 화면 포커스 제한·복원.
- Q&A: 질문 3개와 접기/펼치기 답변 영역. BACK/Esc로 복귀.
- 프레임 확대 중 브라우저 크기를 바꿔도 돌아갈 위치를 현재 레이아웃에서 다시 계산합니다.

## 구조

```text
src/main.tsx           React 진입점
src/App.tsx            소개 전환 / 갤러리 / 동일 프레임 확장 / 상세 정보
src/data.ts            모든 문구 및 작품 제작 정보
src/style.css          기존 색감, 여백, 프레임·반응형·모션 감소
vite.config.ts         영상/썸네일 자동 발견과 manifest 생성
public/videos/         추후 01.mp4~07.mp4 및 썸네일 추가
```

## Vercel / Netlify 배포

- Vercel: Framework `Vite`, Build `npm run build`, Output `dist`. `vercel.json` 포함.
- Netlify: Build `npm run build`, Publish `dist`. `netlify.toml` 포함.
- 파일을 추가하거나 정보를 수정한 뒤 새 빌드를 배포합니다. 환경 변수/서버/API 키가 필요 없습니다.
- 현재 Sites 배포는 소유자 전용 비공개로 유지됩니다.

외부 Google Fonts가 차단되면 시스템 글꼴로 대체됩니다. 대사가 있는 실제 영상을 추가할 경우 자막 `<track>`도 함께 추가하세요.

## 갤러리 여백

갤러리 좌우는 CSS 30mm로 확보합니다. 데스크톱 프레임은 2배 확대된 작품까지 여백 안에 들어오도록 계산하며, 좁은 화면에서는 드래그 및 확대 중 레일 위치를 자동 보정합니다. 가장자리 메뉴는 좌측 상단 DESIGNER SHIN MINKYUNG, 우측 상단 WORKS, 좌측 하단 PORTFOLIO 2026, 우측 하단 Q&A로 구성합니다. 상·하단 중앙에는 문구를 표시하지 않습니다.
