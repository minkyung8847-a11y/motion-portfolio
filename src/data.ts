/** Editable copy and project information. Media is discovered by filename. */
export interface Project {
  id: string; title: string; category: string; overview: string; role: string;
  tools: string; contribution: string; duration: string; year: string;
  /** Optional custom thumbnail URL, otherwise videos/01.webp|jpg|png is discovered. */
  thumbnail?: string;
}
export const projects: Project[] = [
  {
    id: '01', title: 'TESLA CYBER TRUCK', category: 'AI 광고 영상',
    overview: 'AI로 제작한 TESLA 광고 영상입니다.\n강렬한 노래와 박자에 맞춰 사이버 트럭의 차갑고 미래적인 이미지를 표현한 광고 영상을 제작하였습니다.',
    tools: 'After Effects · Midjourney · VEO3', year: '2026.04', duration: '01:07',
    role: '—', contribution: '—',
  },
  {
    id: '02', title: '밴드 합주 모듈형 디바이스', category: '제품 소개 영상',
    overview: '밴드 합주 시 모듈형 마이크를 악기에 착용하여 수음 후 분석 결과를 전달받을 수 있는 제품을 제작한 후, 이를 보여주는 영상을 제작하였습니다.',
    tools: 'Google Flow · Higgsfield · After Effects', year: '2026.11', duration: '00:30',
    role: '—', contribution: '—',
  },
  {
    id: '03', title: 'NODE', category: '밴드 합주 분석 브랜드 영상',
    overview: '밴드 합주에서 연습하는 과정을 강렬한 음악과 매치하여 밴드의 열정적인 분위기를 보여주며, 분석을 하는 것에 대한 흐름을 시각적으로 표현하였습니다.',
    tools: 'Midjourney · After Effects', year: '2026.06', duration: '00:50',
    role: '—', contribution: '—',
  },
  {
    id: '04', title: 'DRUM UP', category: 'AI 드럼 VR 공간 소개 영상',
    overview: 'AI를 통해 생성한 드럼 VR 공간 소개 영상입니다.\nAI를 통해 만든 웹사이트와 VR을 연동하여 실제 VR 기기와 컨트롤러를 사용하여 체험하는 영상을 녹화하고, 이를 소개하는 영상을 제작하였습니다.',
    tools: 'After Effects', year: '2026.11', duration: '01:11',
    role: '—', contribution: '—',
  },
  {
    id: '05', title: 'SIESTA 맥주', category: '맥주 브랜딩 · 광고 영상',
    overview: '대나무를 콘셉트로 휴식 시간이라는 의미를 가진 시에스타 맥주를 브랜딩하여, 이를 광고하는 영상을 만들었습니다.',
    tools: 'VEO3 · After Effects', year: '2025.12', duration: '00:08',
    role: '—', contribution: '—',
  },
  {
    id: '06', title: '기후위기', category: '모션그래픽 · 공모전 출품작',
    overview: '기후위기의 심각성과 실천 방안을 담은 영상입니다.\n환경부, 대구기후위기 공모전에 출품한 영상으로 기후위기의 심각성과 이를 해결하기 위한 방안을 담은 모션그래픽 영상입니다.',
    tools: 'Illustrator · After Effects', year: '2025.11', duration: '01:00',
    role: '—', contribution: '—',
  },
  {
    id: '07', title: '수놓인 따뜻함', category: 'AI 영상 · 공모전 출품작',
    overview: '2026 서울 사랑의 열매 AI 공모전에 출품한 영상입니다.\n한 사람을 위해 만들어진 따뜻함은 연결되어 다시 누군가의 삶을 따뜻하게 한다는 의미를 가지고 있습니다.',
    tools: 'Higgsfield · After Effects', year: '2026.07', duration: '01:00',
    role: '—', contribution: '—',
  },
];
export const siteCopy = {
  edges: {
    topLeft: 'DESIGNER SHIN MINKYUNG', topRightWorks: 'WORKS',
    bottomLeft: 'PORTFOLIO 2026', bottomRight: 'Q&A',
  },
  intro: { name: 'DESIGNER NAME', description: 'INTRODUCTION TEXT' },
  qa: {
    heading: 'Q&A',
    items: [
      { question: '질문 01을 입력해 주세요.', answer: '답변을 입력해 주세요.' },
      { question: '질문 02를 입력해 주세요.', answer: '답변을 입력해 주세요.' },
      { question: '질문 03을 입력해 주세요.', answer: '답변을 입력해 주세요.' },
    ],
  },
  back: '( BACK )', info: '( INFO )',
};
