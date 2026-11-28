import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Play, Plus, X, Download, Volume2, VolumeX, Pause, Maximize, Minimize } from 'lucide-react';
import { projects, profile, type Project } from './data';
import './style.css';

gsap.registerPlugin(ScrollTrigger);
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced() ? 'instant' : 'smooth' });

function Logo() { return <span className="wordmark" aria-label="Motion portfolio">m<span className="logo-dot">.</span></span>; }

function ProjectScene({ project, index, active, onPlay, onDetails, paused }: {
  project: Project; index: number; active: boolean; paused: boolean;
  onPlay: (p: Project) => void; onDetails: (p: Project) => void;
}) {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [motionOff, setMotionOff] = useState(reduced);
  useEffect(() => { const q = matchMedia('(prefers-reduced-motion: reduce)'); const update = () => setMotionOff(q.matches); q.addEventListener('change', update); return () => q.removeEventListener('change', update); }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setLoaded(true); }, { rootMargin: '150px' });
    if (section.current) observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const v = video.current;
    const sync = () => { if (v && active && !paused && !document.hidden && !motionOff) v.play().catch(() => {}); else v?.pause(); };
    sync(); document.addEventListener('visibilitychange', sync);
    return () => { v?.pause(); document.removeEventListener('visibilitychange', sync); };
  }, [active, loaded, paused, motionOff]);
  return <section ref={section} className={`project project-${project.id}`} id={project.id} aria-label={`${project.title} 프로젝트`}>
    <div className="scene-media">
      <img src={project.poster} alt={project.id === 'node' ? '빛을 반사하는 실버 매듭 조형물' : '검은 공간 속 리듬을 표현한 실버 동심원'} loading="lazy" />
      {loaded && !failed && <video ref={video} src={project.preview} muted loop playsInline preload="metadata" poster={project.poster} onError={() => setFailed(true)} aria-hidden="true" />}
    </div>
    <div className="scene-shade" />
    <div className="project-top"><span>SELECTED WORK / {String(index + 1).padStart(2, '0')}</span><span>{project.category} — {project.year}</span></div>
    <div className="project-copy"><span className="eyebrow">{project.tagline}</span><h2>{project.title}</h2><p>{project.description}</p><div className="project-actions"><button className="film-button" onClick={() => onPlay(project)}><Play size={14} fill="currentColor" /> PLAY FILM <span>{project.duration}</span></button><button className="text-button" onClick={() => onDetails(project)}>PROJECT DETAILS <Plus size={17} /></button></div></div>
    <div className="project-bottom"><span>{project.tools.join(' / ')}</span><span>{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span></div>
  </section>;
}

type Overlay = { type: 'works' } | { type: 'about' } | { type: 'film'; project: Project } | { type: 'details'; project: Project } | null;

function FilmPlayer({ project, onClose }: { project: Project; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const [full, setFull] = useState(false);
  const [cinema, setCinema] = useState(false);
  const [fullError, setFullError] = useState('');
  useEffect(() => { const v = video.current; if (v) { v.volume = 0.7; v.play().catch(() => setPlaying(false)); } const sync = () => setFull(!!document.fullscreenElement); document.addEventListener('fullscreenchange', sync); return () => { v?.pause(); document.removeEventListener('fullscreenchange', sync); }; }, []);
  const toggle = () => { const v = video.current; if (v) { if (v.paused) v.play().catch(() => setError(true)); else v.pause(); } };
  const fullscreen = async () => { if (cinema) { setCinema(false); setFull(false); return; } try { if (document.fullscreenElement) await document.exitFullscreen(); else if (box.current?.requestFullscreen) await box.current.requestFullscreen(); else { setCinema(true); setFull(true); } } catch { setCinema(true); setFull(true); setFullError(''); } };
  const format = (value: number) => `${Math.floor(value / 60).toString().padStart(2, '0')}:${Math.floor(value % 60).toString().padStart(2, '0')}`;
  return <div className={`film-shell${cinema ? ' cinema-mode' : ''}`} ref={box} onKeyDownCapture={e => { if (e.key === 'Escape' && cinema) { e.stopPropagation(); setCinema(false); setFull(false); } }}>
    <div className="film-heading"><span>{project.title} <small> / FULL FILM</small></span><button aria-label="영상 닫기" onClick={onClose}><X /></button></div>
    <div className="film-stage"><video ref={video} src={project.film} poster={project.poster} playsInline preload="metadata" onTimeUpdate={e => setTime(e.currentTarget.currentTime)} onLoadedMetadata={e => setDuration(e.currentTarget.duration)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => setError(true)} onClick={toggle} aria-label={`${project.title} 영상`} />{error && <p className="player-error" role="alert">영상을 불러오지 못했습니다. 파일 경로와 네트워크를 확인해 주세요.<button onClick={() => { setError(false); video.current?.load(); }}>다시 시도</button></p>}</div>
    <div className="player-controls"><button onClick={toggle} aria-label={playing ? '일시정지' : '재생'}>{playing ? <Pause size={19} /> : <Play size={19} />}</button><span className="time">{format(time)} / {format(duration)}</span><input className="timeline" type="range" min="0" max={duration || 1} step="0.05" value={time} aria-label="영상 탐색" onChange={e => { if (video.current) video.current.currentTime = Number(e.target.value); }} /><button aria-label={volume ? '음소거' : '음소거 해제'} onClick={() => { const value = volume ? 0 : 0.7; setVolume(value); if (video.current) video.current.volume = value; }}>{volume ? <Volume2 size={19} /> : <VolumeX size={19} />}</button><input className="volume" type="range" min="0" max="1" step="0.01" value={volume} aria-label="음량" onChange={e => { const value = Number(e.target.value); setVolume(value); if (video.current) video.current.volume = value; }} /><button onClick={fullscreen} aria-label={full ? '전체 화면 종료' : '전체 화면'}>{full ? <Minimize size={19} /> : <Maximize size={19} />}</button></div>
    <div className="film-caption"><span>EXPERIMENTAL FILM / DEMO CONTENT</span><span aria-live="polite">{fullError || 'SOUND ON FOR THE FULL EXPERIENCE'}</span></div>
  </div>;
}

function OverlayView({ overlay, close }: { overlay: NonNullable<Overlay>; close: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    root.current?.querySelector<HTMLElement>('button, a, input')?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) close();
      if (e.key === 'Tab') {
        const items = Array.from(root.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input') || []);
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', key);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener('keydown', key); previous?.focus(); };
  }, [close]);
  return <div ref={root} className={`overlay overlay-${overlay.type}`} role="dialog" aria-modal="true" aria-label={overlay.type === 'works' ? '전체 작품' : overlay.type === 'about' ? '디자이너 소개' : overlay.project.title} onClick={e => { if (e.target === e.currentTarget) close(); }}>
    {overlay.type === 'film' ? <FilmPlayer project={overlay.project} onClose={close} /> : <div className="panel"><div className="panel-top"><Logo /><button className="close-button" aria-label="닫기" onClick={close}><X size={26} /></button></div>
      {overlay.type === 'works' ? <><span className="eyebrow">THE COLLECTION / {String(projects.length).padStart(2, '0')} PROJECTS</span><h2 className="panel-title">Selected works<span>.</span></h2><div className="work-list">{projects.map((p, i) => <button key={p.id} onClick={() => { close(); requestAnimationFrame(() => go(p.id)); }}><span className="work-no">{String(i + 1).padStart(2, '0')}</span><img src={p.poster} alt="" /><strong>{p.title}</strong><span className="work-category">{p.category}</span><span>{p.year}</span><Plus /></button>)}</div><p className="panel-note">A selection of experiments in motion, form and feeling.</p></> : overlay.type === 'about' ? <><span className="eyebrow">A LITTLE ABOUT ME</span><h2 className="panel-title">Ideas into<br />movement.</h2><div className="about-grid"><p className="about-statement">형태를 탐구하고,<br />움직임으로 이야기합니다.</p><div><h3>{profile.name}<br /><small>MOTION & VISUAL DESIGNER</small></h3><p>영상과 모션그래픽을 통해 새로운 시각적 경험을 만드는 디자이너입니다. 작은 움직임의 리듬부터 화면 전체의 인상까지, 명확한 의도와 섬세한 디테일을 고민합니다.</p><p>3D 모션, 비주얼 아이덴티티, 타이포그래피를 중심으로 아이디어를 감각적인 이미지로 연결합니다.</p><div className="about-skills">3D MOTION / ART DIRECTION<br />VISUAL IDENTITY / EDITING</div><a className="text-button" href={profile.resume} download>DOWNLOAD RÉSUMÉ <Download size={17} /></a></div></div></> : <><span className="eyebrow">PROJECT / {overlay.project.year}</span><h2 className="panel-title">{overlay.project.title}</h2><img className="detail-image" src={overlay.project.poster} alt={overlay.project.title + ' 메인 비주얼'} /><div className="detail-grid"><div><h3>{overlay.project.tagline}</h3><p>{overlay.project.concept}</p><p className="demo-note">{overlay.project.credits}</p></div><dl><dt>CATEGORY</dt><dd>{overlay.project.category}</dd><dt>ROLE</dt><dd>{overlay.project.role}</dd><dt>TOOLS</dt><dd>{overlay.project.tools.join(' / ')}</dd></dl></div></>}
    </div>}
  </div>;
}

export default function App() {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [active, setActive] = useState('home');
  const [showHint, setShowHint] = useState(true);
  const [globalPaused, setGlobalPaused] = useState(false);
  const previousFocus = useRef<HTMLElement | null>(null);
  const openOverlay = React.useCallback((value: NonNullable<Overlay>) => { previousFocus.current = document.activeElement as HTMLElement; setOverlay(value); }, []);
  const close = React.useCallback(() => { setOverlay(null); requestAnimationFrame(() => previousFocus.current?.focus()); }, []);
  const drag = useRef<{ y: number; scroll: number; moved: boolean; id: number } | null>(null);
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('main > section');
    const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { threshold: 0.55 });
    sections.forEach(s => observer.observe(s));
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hero-line > span', { yPercent: 110, duration: 1.25, stagger: 0.16, ease: 'power4.out', delay: 0.15 });
        gsap.from('.hero-reveal', { opacity: 0, y: 12, duration: 0.9, stagger: 0.1, delay: 0.8 });
        gsap.to('.hero-art', { yPercent: 18, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
        gsap.utils.toArray<HTMLElement>('.project').forEach(section => {
          gsap.fromTo(section.querySelector('.scene-media'), { scale: 0.94, yPercent: -7 }, { scale: 1.08, yPercent: 7, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1 } });
          gsap.fromTo(section.querySelector('.project-copy'), { y: 65, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: section, start: 'top 65%', toggleActions: 'play none none reverse' } });
          gsap.to(section.querySelector('h2'), { y: -32, ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 1 } });
        });
      });
    });
    const scroll = () => setShowHint(window.scrollY < 150); window.addEventListener('scroll', scroll, { passive: true });
    return () => { observer.disconnect(); context.revert(); window.removeEventListener('scroll', scroll); };
  }, []);
  const index = projects.findIndex(p => p.id === active);
  return <>
    <a className="skip-link" href="#node" tabIndex={overlay ? -1 : undefined}>작품으로 바로가기</a>
    <header inert={!!overlay} className="site-header"><button className="brand-button" aria-label="홈으로" onClick={() => go('home')}><Logo /></button><nav aria-label="주 메뉴"><button className={active === 'home' ? 'active' : ''} onClick={() => go('home')}>HOME</button><button onClick={() => openOverlay({ type: 'about' })}>ABOUT</button><button className={index >= 0 ? 'active' : ''} onClick={() => openOverlay({ type: 'works' })}>WORKS <sup>{String(projects.length).padStart(2, '0')}</sup></button><button className={active === 'contact' ? 'active' : ''} onClick={() => go('contact')}>CONTACT</button></nav><span className="header-note">INDEPENDENT DESIGNER<br /><span>AVAILABLE FOR OPPORTUNITIES</span></span></header>
    <main inert={!!overlay} onPointerDown={e => { if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as HTMLElement).closest('button,a,input,video,[role="dialog"]')) return; drag.current = { y: e.clientY, scroll: window.scrollY, moved: false, id: e.pointerId }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => { if (!drag.current || drag.current.id !== e.pointerId) return; const delta = drag.current.y - e.clientY; if (Math.abs(delta) > 6) { drag.current.moved = true; document.body.classList.add('dragging'); window.scrollTo({ top: drag.current.scroll + delta * 1.8, behavior: 'instant' }); } }} onPointerUp={e => { if (drag.current) { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); drag.current = null; document.body.classList.remove('dragging'); } }} onPointerCancel={() => { drag.current = null; document.body.classList.remove('dragging'); }}>
      <section id="home" className="hero" aria-label="디자이너 소개"><div className="hero-art"><img src="/media/hero.jpg" alt="빛과 그림자가 교차하는 금속 조형물" fetchPriority="high" /></div><div className="hero-vignette" /><div className="hero-kicker hero-reveal"><span>PORTFOLIO — 2026</span><span>MOTION & VISUAL DESIGNER</span></div><div className="hero-title"><h1><span className="hero-line"><span>DESIGN IN</span></span><span className="hero-line second"><span>MOTION<span className="period">.</span></span></span></h1><div className="hero-description hero-reveal"><span>{profile.name} / {profile.location}</span><p>Turning ideas into movement.<br />Giving form to the unseen.</p></div></div><div className="hero-bottom hero-reveal"><button className="scroll-prompt" onClick={() => go(projects[0].id)}>SCROLL TO EXPLORE <ArrowDown size={18} className={showHint ? 'float' : ''} /></button><span className="hero-philosophy">형태를 넘어, 감각으로.<br /><span>움직임으로 새로운 관점을 만듭니다.</span></span><button className="showreel" onClick={() => openOverlay({ type: 'film', project: projects[0] })}><span className="play-circle"><Play size={15} fill="currentColor" /></span><span>PLAY SHOWREEL<small>SELECTED MOTION / 00:08</small></span></button></div></section>
      {projects.map((p, i) => <ProjectScene key={p.id} project={p} index={i} active={active === p.id} paused={!!overlay || globalPaused} onPlay={project => openOverlay({ type: 'film', project })} onDetails={project => openOverlay({ type: 'details', project })} />)}
      <section id="contact" className="contact"><div className="contact-top"><span>HAVE A PROJECT IN MIND?</span><span>LET’S MAKE IT MOVE.</span></div><h2>LET’S CREATE<br /><span>SOMETHING.</span></h2><div className="contact-grid"><p>좋은 이야기는 대화에서 시작됩니다.<br /><span>새로운 기회와 협업을 기다립니다.</span></p><div><a className="email" href={`mailto:${profile.email}`}>{profile.email}</a><div className="socials"><a href={profile.instagram} target="_blank" rel="noreferrer">INSTAGRAM</a><a href={profile.behance} target="_blank" rel="noreferrer">BEHANCE</a><a href={profile.resume} download>RÉSUMÉ <Download size={15} /></a></div><small className="placeholder-note">연락처 및 외부 링크는 교체용 예시입니다.</small></div></div><footer><Logo /><span>© 2026 {profile.name}<br />DESIGNED TO MOVE YOU.</span><button onClick={() => go('home')}>BACK TO TOP <Plus size={16} /></button></footer></section>
    </main>
    {index >= 0 && !overlay && <aside className="scene-index" aria-label="작품 탐색"><span>{String(index + 1).padStart(2, '0')}</span><div>{projects.map((p, i) => <button key={p.id} className={active === p.id ? 'selected' : ''} aria-label={`${p.title} 작품으로 이동`} aria-current={active === p.id ? 'true' : undefined} onClick={() => go(p.id)}><span>{String(i + 1).padStart(2, '0')}</span></button>)}</div><span>{String(projects.length).padStart(2, '0')}</span><button className="motion-toggle" aria-label={globalPaused ? '미리보기 재생' : '미리보기 일시정지'} onClick={() => setGlobalPaused(!globalPaused)}>{globalPaused ? <Play size={13} /> : <Pause size={13} />}</button></aside>}
    {overlay && <OverlayView overlay={overlay} close={close} />}
  </>;
}

