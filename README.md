# 신민경 — 영상·모션그래픽 포트폴리오

React · TypeScript · Vite · GSAP/ScrollTrigger. 기존 배경 `#e9e8e1`, 텍스트 `#1b1b19`, DM Sans/Noto Sans KR 폰트를 유지합니다.

## 실행과 배포

Node.js 20.19+ 또는 22.12+ 환경에서:

```sh
npm install
npm run dev
npm run build
npm run preview
```

- Vercel: Vite / Build `npm run build` / Output `dist`. `vercel.json` 포함.
- Netlify: Build `npm run build` / Publish `dist`. `netlify.toml` 포함.
- 현재 Sites 배포는 기존 소유자 전용 비공개 접근을 유지합니다.
- 파일·문구 변경 후 재빌드·재배포합니다. 원본 영상 재인코딩은 일반 빌드에 포함되지 않습니다.

## 페이지 흐름

**INTRO → WORKS → Q&A → REFERENCE → CONTACT**

- INTRO: “안녕하세요,” / “디자이너 신민경입니다.” 두 줄의 순차 등장. 스크롤 안내로 WORKS 이동.
- WORKS: 기존 7개 영상의 호버 2배 확대, 가로 드래그, 클릭 확장, BACK/Esc 축소 복귀 유지.
- Q&A: 제공한 3개 질문과 답변 원문을 에디토리얼 인터뷰 형식으로 표시. 카드/아코디언 없이 전체 원문을 읽습니다.
- REFERENCE: 16:9 빈 프레임 2개. 데스크톱 가로 배치, 모바일 세로 배치. 영상 제목·제작자·선정 이유는 추후 작성.
- CONTACT: 연락처를 입력할 페이지. 현재 이메일·외부 링크는 비어 있으며 임의 주소를 사용하지 않습니다.

WORKS 메뉴는 갤러리로, 우측 하단 Q&A는 인터뷰 섹션으로 이동합니다. CONTACT의 BACK TO TOP은 INTRO로 돌아갑니다. 모든 탐색은 네이티브 스크롤을 사용합니다.

화면 가장자리 여백은 모든 화면에서 **15px**입니다. `src/style.css`의 `--edge-x`, `--edge-y`, `--gallery-margin`에서 관리합니다. 프레임 간격·질문과 답변 간격은 별도 값으로 유지합니다.

## 작품 정보와 순서

내용은 `src/data.ts`의 `projects` 배열에 있습니다. 설명·사용 툴·제작 시기·영상 길이는 기존 제공 정보를 유지합니다. 역할/기여도는 미제공 항목이므로 `—`입니다.

| 파일 번호 | 표시 작품명 | 길이 | 제작 시기 |
| --- | --- | --- | --- |
| 01 | TESLA CYBERTRUCK | 01:07 | 2026.04 |
| 02 | NŌDE — Product Film | 00:30 | 2026.11 |
| 03 | NŌDE — Brand Film | 00:50 | 2026.06 |
| 04 | DRUM UP | 01:11 | 2026.11 |
| 05 | SIESTA | 00:08 | 2025.12 |
| 06 | CLIMATE CRISIS | 01:00 | 2025.11 |
| 07 | 수놓인 따뜻함 | 01:00 | 2026.07 |

원본은 `영상 포폴` 폴더에 보존합니다. 일반 웹용 본편은 H.264/AAC, faststart, 파일당 25MiB 미만입니다. `scripts/media-info.json`에 원본명·해상도·길이·용량이 기록되어 있습니다.

## 영상 교체

```text
public/videos/
  01.mp4           본편 (02~07도 같은 규칙)
  01.preview.mp4   선택: 호버용 짧은 음소거 영상
  01.jpg           선택: 썸네일 (.webp, .jpg, .png 순으로 탐색)
```

`vite.config.ts`가 존재하는 파일만 `video-manifest.json`에 연결하므로 파일이 없거나 재생에 실패하면 조용히 빈 프레임으로 대체합니다. 개발 중 파일 추가/삭제를 감지합니다. 썸네일이 있으면 호버 전에는 영상 요청을 하지 않습니다.

현재는 짧은 미리보기와 원본 비율·사운드를 유지한 본편을 분리해 제공합니다. 화면 밖, 비활성 탭, 상세 화면 진입 시 미리보기를 정지합니다. 실제 프레임 DOM을 유지하며 확장한 뒤 같은 영상 요소에서 본편 소스로 전환합니다. 기본 재생 컨트롤과 INFO 토글을 사용할 수 있습니다.

## 07번 검은 여백 제거

**원본 파일과 기존 `public/videos/07.mp4`는 수정하지 않았습니다.** 사이트에서는 별도로 만든 표시 전용 파일을 자동 선택합니다.

- 전체 길이 cropdetect 결과: 원본 1080×1920 중 실제 콘텐츠는 **x=0, y=600, 너비=1080, 높이=720**.
- 위/아래 각 1080×600 영역을 1798개 디코딩 프레임에서 검사: 영상 범위 검정(Y=16)을 고려한 임계값 24에서 모두 100% 검정.
- 실제 콘텐츠는 **3:2**입니다. 자막·화면을 자르거나 왜곡하지 않고, 양옆 각 100px을 기존 프레임색으로 보완해 **1280×720 (16:9)**로 표시합니다.
- 같은 표시본을 갤러리 썸네일·호버 미리보기·상세·기본 전체 화면 재생에 적용합니다.
- 마지막 자막 프레임을 별도로 확인했습니다.
- 원본 보존 SHA-256과 크롭 좌표는 `scripts/crop-07.json`에 기록합니다.

```text
public/videos/07.display.mp4
public/videos/07.display.preview.mp4
public/videos/07.display.jpg
```

`.display.mp4`가 있으면 기본 파일보다 우선합니다. 새 07번 원본으로 교체할 때는 기존 표시본도 다시 생성하거나 함께 교체하세요. 원본이 달라지면 기존 크롭 좌표를 그대로 적용하지 말고 새 검정 여백을 확인하세요.

## 레퍼런스 추가

현재는 두 프레임 모두 **미디어를 포함하지 않습니다**. 다음 중 하나를 사용합니다.

1. `public/references/01.mp4`, `02.mp4`를 추가하면 자동 연결됩니다. 같은 이름의 `.jpg`/`.webp`/`.png`도 사용할 수 있습니다.
2. `src/data.ts`의 `references` 객체에서 `youtubeUrl`에 실제 유튜브 링크를 넣습니다. watch/share/shorts URL을 지원하며 사용자가 PLAY를 누른 뒤 임베드를 로드합니다.
3. 직접 호스팅/CDN 영상은 `videoSrc`에 주소를 넣습니다.

각 객체의 `title`, `creator`, `reason`에 영상 제목·제작자·선정 이유를 입력합니다. 빈 값은 “추후 입력”으로 표시합니다. 레퍼런스 영상은 화면을 벗어나면 정지합니다.

## 문구와 연락처

- 소개: `siteCopy.intro.lines`
- 인터뷰 원문: `siteCopy.qa.items`의 `category`, `question`, `answer` (답변의 빈 줄은 문단 구분)
- 이메일/Instagram/Behance: `siteCopy.contact`
- 가장자리 메뉴와 문구: `siteCopy.edges`

Google Fonts 연결이 불가능하면 시스템 글꼴로 대체됩니다. 키보드 탐색, 포커스 표시·복원, 모달 포커스 제한, 모션 감소 설정을 지원합니다. 대사가 있는 영상에는 추후 자막 `<track>`을 추가할 수 있습니다.

## 원본에서 웹용 사본 재생성 (선택)

```sh
npm install --prefix .media-tools ffmpeg-static ffprobe-static --no-audit --no-fund
node scripts/prepare-videos.mjs "../영상 포폴"
node scripts/prepare-display-07.mjs
npm run build
```

재생성 스크립트는 웹용 파일을 덮어쓰며 원본은 읽기 전용으로 엽니다. `.media-tools`는 Git/배포에서 제외됩니다. 표준 파일을 교체만 할 때는 재인코딩 도구를 설치할 필요가 없습니다.
