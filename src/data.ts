/** Editable copy and project information. Media is discovered by filename. */
export interface Project {
  id: string; title: string; category: string; overview: string; role: string;
  tools: string; contribution: string; duration: string; year: string;
  /** Optional custom thumbnail URL, otherwise videos/01.webp|jpg|png is discovered. */
  thumbnail?: string;
}
export const projects: Project[] = Array.from({ length: 7 }, (_, index) => ({
  id: String(index + 1).padStart(2, '0'), title: 'PROJECT TITLE', category: 'CATEGORY',
  overview: 'OVERVIEW TEXT', role: 'ROLE TEXT', tools: 'TOOLS TEXT',
  contribution: 'CONTRIBUTION TEXT', duration: 'DURATION', year: 'YEAR',
}));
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
