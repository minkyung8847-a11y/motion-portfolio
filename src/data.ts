/** Editable copy and project information. Media is discovered by filename. */
export interface Project {
  id: string; title: string; category: string; overview: string; role: string;
  tools: string; contribution: string; duration: string; year: string;
  /** Optional custom thumbnail URL, otherwise videos/01.webp|jpg|png is discovered. */
  thumbnail?: string;
}
export const projects: Project[] = [
  {
    id: '01', title: 'TESLA CYBERTRUCK', category: 'AI 광고 영상',
    overview: 'AI로 제작한 TESLA 광고 영상입니다.\n강렬한 노래와 박자에 맞춰 사이버 트럭의 차갑고 미래적인 이미지를 표현한 광고 영상을 제작하였습니다.',
    tools: 'After Effects · Midjourney · VEO3', year: '2026.04', duration: '01:07',
    role: '—', contribution: '—',
  },
  {
    id: '02', title: 'NŌDE — Product Film', category: '제품 소개 영상',
    overview: '밴드 합주 시 모듈형 마이크를 악기에 착용하여 수음 후 분석 결과를 전달받을 수 있는 제품을 제작한 후, 이를 보여주는 영상을 제작하였습니다.',
    tools: 'Google Flow · Higgsfield · After Effects', year: '2026.11', duration: '00:30',
    role: '—', contribution: '—',
  },
  {
    id: '03', title: 'NŌDE — Brand Film', category: '밴드 합주 분석 브랜드 영상',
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
    id: '05', title: 'SIESTA', category: '맥주 브랜딩 · 광고 영상',
    overview: '대나무를 콘셉트로 휴식 시간이라는 의미를 가진 시에스타 맥주를 브랜딩하여, 이를 광고하는 영상을 만들었습니다.',
    tools: 'VEO3 · After Effects', year: '2025.12', duration: '00:08',
    role: '—', contribution: '—',
  },
  {
    id: '06', title: 'CLIMATE CRISIS', category: '모션그래픽 · 공모전 출품작',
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
  intro: { lines: ['안녕하세요,', '디자이너 신민경입니다.'], scroll: 'SCROLL TO WORKS' },
  qa: {
    heading: 'Q&A',
    items: [
      {
        category: 'STRENGTH', question: '본인의 작업상 강점이나 특기는 무엇인가요?',
        answer: '음악과 효과음을 활용한 리듬감 있는 영상 연출에 자신이 있습니다. 음악의 박자와 흐름에 맞춰 화면을 전환하고, 다양한 효과음을 활용하여 영상의 몰입도를 높이는 것을 좋아합니다.\n\n또한 하나의 표현 방식에 국한되지 않고 AI, 3D, 모션그래픽 등 다양한 기술과 매체를 적극적으로 활용하여 새로운 시각적 표현을 시도하는 것이 저의 강점입니다.',
      },
      {
        category: 'WEAKNESS', question: '본인의 작업에서 상대적으로 부족한 부분은 무엇인가요?',
        answer: '음악과 박자를 활용한 역동적인 영상 연출에 익숙하지만, 강렬한 연출 방식으로 인해 호불호가 갈리는 경우가 있습니다. 또한 느린 호흡과 섬세한 감정선을 중심으로 한 영상 연출은 상대적으로 부족하다고 생각합니다.\n\n디테일과 시각적 완성도를 중요하게 생각하다 보니 특정 장면에 많은 시간을 투자하는 편입니다. 전체적인 작업 흐름을 고려하여 효율적으로 시간을 분배하는 능력을 보완하고자 합니다.',
      },
      {
        category: 'INSPIRATION', question: '본인이 추구하는 영상미는 무엇인가요?',
        answer: '음악과 화면의 움직임이 조화를 이루는 리듬감 있는 영상미를 추구합니다. 자극적이거나 과도한 연출 없이도 간결한 화면 구성과 감각적인 움직임을 통해 보는 사람에게 재미와 몰입감을 전달하고 싶습니다.\n\n단순히 시각적으로 아름다운 영상을 넘어, 다시 보고 싶고 오랫동안 기억에 남는 영상을 만드는 것이 목표입니다.',
      },
    ],
  },
  contact: { heading: 'CONTACT', email: 'rntmfalsrud@naver.com', instagram: '', behance: '' },
  back: '( BACK )', info: '( INFO )',
};

export interface Reference {
  id: string; label: string; title: string; creator: string; reason: string;
  videoSrc: string; youtubeUrl: string;
}
// Add public/references/01.mp4 or a youtubeUrl below. Empty entries stay empty.
export const references: Reference[] = [
  { id: '01', label: 'REFERENCE 01', title: 'Refreshed', creator: 'OpenAI ChatGPT', reason: '도형, 레이아웃, 폰트만으로 구성된 절제된 화면 위에 독특한 효과음이 더해져 시선을 자연스럽게 집중시킵니다. 군더더기 없이 깔끔하고 매끄럽게 이어지는 흐름이 오랫동안 기억에 남으며, 제가 가장 추구하는 영상 스타일입니다.', videoSrc: '', youtubeUrl: '' },
];
