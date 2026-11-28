export interface Project {
  id: string; title: string; year: string; category: string; tagline: string;
  description: string; tools: string[]; role: string; duration: string;
  poster: string; preview: string; film: string; concept: string; credits: string;
}

// Add or reorder projects here. Media paths are relative to public/.
export const projects: Project[] = [
  {
    id: 'node', title: 'NŌDE', year: '2026', category: '3D MOTION EXPLORATION',
    tagline: 'Where form finds its rhythm.',
    description: '차가운 금속과 유기적인 움직임 사이. 연결과 순환을 주제로 형태의 새로운 가능성을 탐구합니다.',
    tools: ['Cinema 4D', 'Redshift', 'After Effects'], role: 'Art direction · 3D design · Animation', duration: '00:08',
    poster: '/media/node-poster.jpg', preview: '/media/node-preview.mp4', film: '/media/node-film.mp4',
    concept: '하나의 선이 연결되고, 뒤틀리고, 다시 제자리로 돌아옵니다. 조형의 연속성과 빛의 변화만으로 감정을 전하는 모션 스터디입니다.',
    credits: '데모 프로젝트 / 웹사이트용 절차적 그래픽 및 합성 사운드. 프로그램 표기는 교체용 예시입니다.',
  },
  {
    id: 'drum-up', title: 'DRUM UP', year: '2025', category: 'EXPERIMENTAL VISUAL IDENTITY',
    tagline: 'Feel the sound. See the energy.',
    description: '소리는 진동이 되고, 진동은 이미지가 됩니다. 리듬의 에너지를 흑백의 시각 언어로 번역한 실험입니다.',
    tools: ['After Effects', 'Blender', 'Premiere Pro'], role: 'Visual identity · Motion design · Editing', duration: '00:08',
    poster: '/media/drum-up-poster.jpg', preview: '/media/drum-up-preview.mp4', film: '/media/drum-up-film.mp4',
    concept: '동심원과 반복되는 파형은 보이지 않는 소리를 드러냅니다. 대비, 반복, 공간의 변화를 통해 리듬을 시각적으로 경험하게 합니다.',
    credits: '데모 프로젝트 / 웹사이트용 절차적 그래픽 및 합성 사운드. 실제 작품과 크레딧으로 교체해 주세요.',
  },
];

// Replace these examples with your real identity and contact details.
export const profile = {
  name: 'YOUR NAME', email: 'hello@example.com',
  instagram: 'https://www.instagram.com/', behance: 'https://www.behance.net/',
  resume: '/resume.txt', location: 'SEOUL, SOUTH KOREA',
};
