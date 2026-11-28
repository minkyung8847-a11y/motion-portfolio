# DESIGN IN MOTION.

React + TypeScript + Vite + GSAP/ScrollTrigger 기반 영상·모션그래픽 디자이너 포트폴리오.
NŌDE와 DRUM UP은 교체 가능한 데모 작품입니다. 이름·연락처·경력은 실제 정보로 교체하세요.

## 실행

Node.js 20.19+ 또는 22.12+ 권장.

```sh
npm install
npm run dev
```

프로덕션 빌드: `npm run build` / 빌드 미리보기: `npm run preview`.

## 콘텐츠 교체

| 항목 | 수정 위치 |
| --- | --- |
| 이름, 이메일, Instagram, Behance, 이력서 경로 | `src/data.ts` → `profile` |
| 작품명, 연도, 설명, 프로그램, 역할, 재생시간 | `src/data.ts` → `projects` |
| 작품 추가/순서 변경 | `projects` 배열에 객체 추가/순서 변경; 번호·Works 목록 자동 반영 |
| 첫 화면 이미지 | `public/media/hero.jpg` |
| NŌDE 포스터 | `public/media/node-poster.jpg` |
| NŌDE 음소거 미리보기 | `public/media/node-preview.mp4` |
| NŌDE 사운드 포함 본편 | `public/media/node-film.mp4` |
| DRUM UP 포스터 | `public/media/drum-up-poster.jpg` |
| DRUM UP 미리보기/본편 | `public/media/drum-up-preview.mp4`, `drum-up-film.mp4` |
| 이력서 | `public/resume.txt`는 샘플. `public/resume.pdf` 추가 후 `profile.resume` 수정 |
| About 소개 및 메인 문장 | `src/App.tsx` → `OverlayView`의 About, `hero` |
| 스타일, 모바일 기준 | `src/style.css` (700px, 1100px) |
| 제목, 검색 설명 | `index.html` |

`public/`의 파일은 URL에서 `/`부터 시작합니다. 예: `public/media/new-film.mp4` → `/media/new-film.mp4`.
기존 파일명 그대로 교체하면 데이터 수정 없이 반영됩니다. 본편 길이를 바꾸면 `duration`도 함께 수정하세요.
이메일과 소셜 링크는 현재 서비스 홈으로 연결되는 예시이며, 이력서는 실제 경력 문서가 아닌 교체 안내 샘플입니다.

## 영상 권장값

- H.264 MP4 / yuv420p / AAC, `faststart` 설정. 16:9 권장.
- 미리보기: 720p, 6–12초, 음성 트랙 제거, 루프로 자연스럽게 연결. 2–6MB 권장.
- 본편: 1080p 또는 CDN URL. 대용량 영상은 전용 영상 호스팅/CDN 권장.
- 포스터: JPG/WebP, 1920px 정도. 영상 로드 실패 시에도 포스터와 작품 정보 유지.
- 데이터의 `preview`, `film`, `poster`에 원격 HTTPS 주소도 사용 가능. CORS 및 재생 허용 설정은 해당 호스트에서 확인.

데모 영상과 이미지는 `scripts/generate-media.mjs`로 직접 생성한 절차적 조형 그래픽입니다. 외부 스톡 자산을 사용하지 않았으며 원본 작품으로 자유롭게 교체할 수 있습니다. 데모 본편은 테스트용 합성 사운드를 포함합니다. 제작 프로그램과 역할은 예시입니다.
데모 재생성: `node scripts/generate-media.mjs` (기존 데모 파일을 덮어씁니다).

## 인터랙션 및 접근성

- 네이티브 휠·트랙패드·모바일 터치 스크롤. 스크롤 가로채기·강제 스냅·핀 고정 없음.
- 마우스로 빈 영역을 누르고 위/아래로 드래그하여 탐색. 버튼·링크·영상·입력창은 드래그에서 제외.
- ScrollTrigger의 확대·패럴랙스·텍스트 순차 등장. Lenis 없이 네이티브 스크롤 유지.
- IntersectionObserver로 화면에 가까운 영상만 지연 로드. 활성 작품 하나만 음소거 재생.
- 모달, 브라우저 비활성 탭, 화면 밖, 미리보기 일시정지 시 자동 정지.
- `prefers-reduced-motion`을 켜면 스크롤/인트로 애니메이션 및 미리보기 자동재생 해제. 본편은 사용자가 직접 실행 가능.
- 작품 인디케이터 아래 버튼으로 미리보기 정지/재생.
- Tab/Shift+Tab 키보드 탐색, 모달 포커스 제한·복원, Esc 닫기, 바로가기 링크.
- 본편: 재생/일시정지, 탐색 바, 음소거·음량, 전체 화면, 닫기. 네이티브 Fullscreen API 미지원 시 브라우저 안 전체 화면 모드 제공.
- 브라우저 자동재생 정책이 차단하면 포스터를 유지하고 Play 버튼으로 본편 실행.
- 이 샘플 영상은 대사가 없어 별도 자막이 없습니다. 실제 대사가 있는 영상으로 바꿀 때 `<track kind="captions">`도 추가하세요.

## 배포

### Vercel

Git 저장소를 Import하고 Framework `Vite` 선택. Build command `npm run build`, Output directory `dist`. `vercel.json` 포함.

### Netlify

Git 저장소 연결. Build command `npm run build`, Publish directory `dist`. `netlify.toml` 포함.

모든 화면이 한 페이지/모달로 구성되어 별도 SPA 라우팅 설정이 필요 없습니다.
데모 생성 라이브러리는 개발 의존성이고 사이트 방문자에게 전송되지 않습니다. 빌드 시 기존 `public/media` 파일을 그대로 사용하므로 재생성할 필요가 없습니다.

## 구조

```text
src/data.ts                 교체 가능한 모든 작품 데이터와 연락처
src/main.tsx                React 진입점
src/App.tsx                 App / ProjectScene / OverlayView / FilmPlayer
src/style.css               타이포그래피·장면·반응형·모션 감소
public/media/               이미지·미리보기·본편
public/resume.txt           교체용 다운로드 샘플
scripts/generate-media.mjs  오리지널 데모 미디어 생성 도구
```

외부 Google Fonts를 불러오며 연결 불가 시 시스템 글꼴로 대체됩니다. 완전한 자체 호스팅이 필요하면 폰트를 로컬 woff2 파일로 저장하고 CSS의 Google Fonts import를 `@font-face`로 교체하세요.
