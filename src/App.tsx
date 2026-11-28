import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects, references, siteCopy, type Project } from './data';
import ReferenceFilm from './ReferenceFilm';
import './style.css';

gsap.registerPlugin(ScrollTrigger);
type Asset = { video?: string; preview?: string; thumbnail?: string };
type Manifest = Record<string, Asset>;
const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

function useVideoManifest() {
  const [manifest, setManifest] = useState<Manifest>({});
  useEffect(() => {
    let alive = true;
    const controller = new AbortController();
    const refresh = async () => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}video-manifest.json`, { cache: 'no-cache', signal: controller.signal });
        if (!response.ok) return;
        const value: Manifest = await response.json();
        if (alive) setManifest(value);
      } catch { /* Empty slots never show a media error. */ }
    };
    void refresh();
    const visible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener('visibilitychange', visible);
    if (import.meta.hot) import.meta.hot.on('portfolio:media', refresh);
    return () => {
      alive = false; controller.abort();
      document.removeEventListener('visibilitychange', visible);
      if (import.meta.hot) import.meta.hot.off('portfolio:media', refresh);
    };
  }, []);
  return manifest;
}

function ProjectMedia({ project, asset, preview, detail, reduced }: {
  project: Project; asset?: Asset; preview: boolean; detail: boolean; reduced: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [requested, setRequested] = useState(false);
  const thumbnail = project.thumbnail || asset?.thumbnail;
  const source = detail ? asset?.video : (asset?.preview || asset?.video);
  useEffect(() => { if (preview || detail) setRequested(true); }, [preview, detail]);
  useEffect(() => { setVideoFailed(false); setReady(false); }, [source]);
  useEffect(() => setImageFailed(false), [thumbnail]);
  useEffect(() => {
    const element = video.current;
    const sync = () => {
      if (!element) return;
      element.muted = !detail; element.loop = !detail;
      if (!document.hidden && (detail || (preview && !reduced))) void element.play().catch(() => {});
      else element.pause();
    };
    sync(); document.addEventListener('visibilitychange', sync);
    return () => { element?.pause(); document.removeEventListener('visibilitychange', sync); };
  }, [preview, detail, reduced, source, videoFailed, requested]);
  return <>
    {thumbnail && !imageFailed && <img className="frame-thumbnail" src={thumbnail} alt="" onError={() => setImageFailed(true)} draggable={false} />}
    {source && (requested || preview || detail) && !videoFailed && <video ref={video} className={`frame-video${ready || detail ? ' media-ready' : ''}`}
      src={source} poster={!imageFailed ? thumbnail : undefined} preload={detail ? 'metadata' : 'none'} playsInline
      muted={!detail} loop={!detail} controls={detail}
      onLoadedMetadata={() => {
        const element = video.current;
        if (element && !detail && !preview && element.currentTime === 0 && element.duration > 0) element.currentTime = Math.min(0.01, element.duration / 2);
      }} onLoadedData={() => setReady(true)} onError={() => setVideoFailed(true)} aria-label={`${project.id} ${project.title} 영상`} />}
    {(!asset?.video || videoFailed || !ready) && (!thumbnail || imageFailed) && <span className="frame-number" aria-hidden="true">{project.id}</span>}
  </>;
}

function useDialogFocus(element: React.RefObject<HTMLElement | null>, enabled: boolean, onClose: () => void) {
  useEffect(() => {
    if (!enabled) return;
    const focusable = () => Array.from(element.current?.querySelectorAll<HTMLElement>('button:not([disabled]), summary, a[href], input, video[controls], [tabindex="0"]') || []);
    const timer = requestAnimationFrame(() => focusable()[0]?.focus({ preventScroll: true }));
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) { event.preventDefault(); onClose(); }
      if (event.key !== 'Tab') return;
      const items = focusable(), first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => { cancelAnimationFrame(timer); document.removeEventListener('keydown', key); };
  }, [element, enabled, onClose]);
}

export default function App() {
  const reduced = useReducedMotion(), manifest = useVideoManifest();
  const page = useRef<HTMLElement>(null), story = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
  const gallery = useRef<HTMLDivElement>(null), aperture = useRef<HTMLDivElement>(null), rail = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLElement>(null), expansionHost = useRef<HTMLDivElement>(null);
  const information = useRef<HTMLElement>(null);
  const surfaces = useRef(new Map<string, HTMLElement>()), slots = useRef(new Map<string, HTMLDivElement>());
  const selectedRef = useRef<Project | null>(null);
  const expansion = useRef<{ element: HTMLElement; parent: HTMLElement } | null>(null);
  const drag = useRef<{ startX: number; startY: number; origin: number; moved: boolean; pointer: number } | null>(null);
  const offset = useRef(0), suppressClick = useRef(0), busy = useRef(false);
  const previousFocus = useRef<HTMLElement | null>(null);
  const [galleryReady, setGalleryReady] = useState(false), [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<Project | null>(null), [expanded, setExpanded] = useState(false);
  const [closing, setClosing] = useState(false), [infoOpen, setInfoOpen] = useState(true);
  const [dragging, setDragging] = useState(false), [worksVisible, setWorksVisible] = useState(true);

  // Keep native video controls above the information area, including long Korean copy.
  useLayoutEffect(() => {
    const update = () => detail.current?.style.setProperty('--info-height', `${infoOpen && expanded ? information.current?.getBoundingClientRect().height || 0 : 0}px`);
    const observer = new ResizeObserver(update);
    if (information.current) observer.observe(information.current);
    update();
    return () => observer.disconnect();
  }, [selected, expanded, infoOpen]);

  useLayoutEffect(() => {
    const scope = gsap.context(() => {
      if (!reduced) gsap.from('.intro-line > span', { yPercent: 105, opacity: 0, duration: 1.1, stagger: 0.18, delay: 0.15, ease: 'power3.out' });
      gsap.timeline({ scrollTrigger: {
        trigger: story.current, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.45,
        onUpdate: trigger => setGalleryReady(trigger.progress > 0.68),
      } })
        .to('.intro-copy', { autoAlpha: 0, y: reduced ? 0 : -35, ease: 'none', duration: 0.42 }, 0)
        .fromTo('.gallery-window', { autoAlpha: 0, y: reduced ? 0 : 24 }, { autoAlpha: 1, y: 0, ease: 'none', duration: 0.5 }, 0.42);
      if (!reduced) gsap.utils.toArray<HTMLElement>('.editorial-reveal').forEach(element => {
        gsap.from(element, { autoAlpha: 0, y: 24, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 88%', once: true } });
      });
    }, page);
    return () => scope.revert();
  }, [reduced]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setWorksVisible(entry.isIntersecting && entry.intersectionRatio >= 0.3), { threshold: [0, 0.3] });
    if (stage.current) observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  const goToGallery = useCallback(() => {
    if (!story.current) return;
    window.scrollTo({ top: story.current.offsetTop + story.current.offsetHeight - innerHeight, behavior: reduced ? 'instant' : 'smooth' });
  }, [reduced]);

  const goToSection = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
  }, [reduced]);

  const setOffset = useCallback((value: number) => {
    if (!rail.current || !aperture.current) return;
    const limit = Math.max(0, (rail.current.offsetWidth - aperture.current.clientWidth) / 2);
    offset.current = Math.max(-limit, Math.min(limit, value));
    rail.current.style.transform = `translate3d(${offset.current}px,0,0)`;
  }, []);

  // Keep the growing active frame inside the reserved margins on every layout update.
  useLayoutEffect(() => {
    const keepVisible = () => {
      if (selectedRef.current || !rail.current || !aperture.current) return;
      setOffset(offset.current);
      if (!hovered || drag.current?.moved) return;
      const slot = slots.current.get(hovered);
      if (!slot) return;
      const frame = slot.getBoundingClientRect(), bounds = aperture.current.getBoundingClientRect();
      const shift = frame.left < bounds.left ? bounds.left - frame.left : frame.right > bounds.right ? bounds.right - frame.right : 0;
      if (Math.abs(shift) > 0.01) setOffset(offset.current + shift);
    };
    const observer = new ResizeObserver(keepVisible);
    if (rail.current) observer.observe(rail.current);
    if (aperture.current) observer.observe(aperture.current);
    slots.current.forEach(slot => observer.observe(slot));
    keepVisible();
    return () => observer.disconnect();
  }, [hovered, setOffset]);

  useEffect(() => {
    const resize = () => {
      setOffset(offset.current);
      if (selectedRef.current && expansion.current && !busy.current) gsap.set(expansion.current.element, { left: 0, top: 0, width: innerWidth, height: innerHeight });
    };
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [setOffset]);

  const openProject = (project: Project) => {
    if (selectedRef.current || busy.current || performance.now() < suppressClick.current) return;
    const element = surfaces.current.get(project.id), parent = slots.current.get(project.id);
    if (!element || !parent || !expansionHost.current) return;
    previousFocus.current = document.activeElement as HTMLElement;
    const rect = element.getBoundingClientRect();
    selectedRef.current = project; expansion.current = { element, parent }; busy.current = true;
    setSelected(project); setExpanded(false); setClosing(false); setInfoOpen(true);
    document.body.style.overflow = 'hidden';
    // Reparent the actual frame: the same video element expands and returns.
    expansionHost.current.appendChild(element);
    gsap.set(element, { position: 'fixed', left: rect.left, top: rect.top, width: rect.width, height: rect.height, zIndex: 51 });
    gsap.to(element, { left: 0, top: 0, width: innerWidth, height: innerHeight, duration: reduced ? 0 : 0.85, ease: 'power3.inOut',
      onComplete: () => { gsap.set(element, { left: 0, top: 0, width: innerWidth, height: innerHeight }); busy.current = false; setExpanded(true); },
    });
  };

  const closeProject = useCallback(() => {
    const current = expansion.current;
    if (!current || !selectedRef.current || closing) return;
    busy.current = true; setClosing(true); setExpanded(false);
    const rect = current.parent.getBoundingClientRect();
    gsap.killTweensOf(current.element);
    gsap.to(current.element, { left: rect.left, top: rect.top, width: rect.width, height: rect.height, duration: reduced ? 0 : 0.75, ease: 'power3.inOut',
      onComplete: () => {
        current.parent.appendChild(current.element); gsap.set(current.element, { clearProps: 'all' });
        expansion.current = null; selectedRef.current = null; busy.current = false;
        document.body.style.overflow = '';
        setSelected(null); setClosing(false); setHovered(null);
        requestAnimationFrame(() => previousFocus.current?.focus({ preventScroll: true }));
      },
    });
  }, [closing, reduced]);

  useDialogFocus(detail, !!selected, closeProject);
  useEffect(() => () => {
    const current = expansion.current;
    if (current) { gsap.killTweensOf(current.element); current.parent.appendChild(current.element); }
    document.body.style.overflow = '';
  }, []);

  const selectAdjacent = (index: number) => {
    const target = projects[Math.max(0, Math.min(projects.length - 1, index))], slot = slots.current.get(target.id);
    if (slot && rail.current && aperture.current) {
      const rect = slot.getBoundingClientRect(), bounds = aperture.current.getBoundingClientRect();
      const shift = rect.left < bounds.left ? bounds.left - rect.left : rect.right > bounds.right ? bounds.right - rect.right : 0;
      setOffset(offset.current + shift);
      slot.querySelector<HTMLButtonElement>('.frame-hit')?.focus({ preventScroll: true });
    }
  };
  const blocked = !!selected;
  const metaFields: Array<[string, keyof Project]> = [
    ['PROJECT TITLE', 'title'], ['CATEGORY', 'category'], ['OVERVIEW', 'overview'], ['ROLE', 'role'],
    ['TOOLS', 'tools'], ['CONTRIBUTION', 'contribution'], ['DURATION', 'duration'], ['YEAR', 'year'],
  ];

  return <>
    <a className="skip-link" href="#gallery" onClick={event => { event.preventDefault(); goToGallery(); }} tabIndex={blocked ? -1 : 0}>작품 갤러리로 바로가기</a>
    <header className="edge-header" inert={blocked}>
      <button className="edge top-left" onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })}>{siteCopy.edges.topLeft}</button>
      <nav className="edge top-right" aria-label="주 메뉴"><button onClick={goToGallery}>{siteCopy.edges.topRightWorks}</button></nav>
    </header>
    <main ref={page} inert={blocked}>
    <section ref={story} className="story" id="home"><div ref={stage} className="stage">
      <section className="intro-copy" aria-label="디자이너 소개" inert={blocked || galleryReady} aria-hidden={galleryReady}>
        <h1>{siteCopy.intro.lines.map(line => <span className="intro-line" key={line}><span>{line}</span></span>)}</h1>
        <button className="intro-scroll" onClick={goToGallery}>{siteCopy.intro.scroll}</button>
      </section>
      <div ref={gallery} id="gallery" className={`gallery-window${dragging ? ' is-dragging' : ''}${galleryReady ? ' is-ready' : ''}${blocked && !closing ? ' is-obscured' : ''}`}
        role="region" aria-label="7개 작품 가로형 영상 갤러리" inert={blocked || !galleryReady} aria-hidden={!galleryReady || blocked}
        onPointerDown={event => {
          if (!galleryReady || blocked || (event.pointerType === 'mouse' && event.button !== 0)) return;
          drag.current = { startX: event.clientX, startY: event.clientY, origin: offset.current, moved: false, pointer: event.pointerId };
        }}
        onPointerMove={event => {
          const gesture = drag.current;
          if (!gesture || gesture.pointer !== event.pointerId || blocked) return;
          const dx = event.clientX - gesture.startX, dy = event.clientY - gesture.startY;
          if (!gesture.moved && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
            gesture.moved = true; setDragging(true); setHovered(null); event.currentTarget.setPointerCapture(event.pointerId);
          }
          if (gesture.moved) setOffset(gesture.origin + dx);
        }}
        onPointerUp={event => {
          if (drag.current?.moved) suppressClick.current = performance.now() + 250;
          if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
          drag.current = null; setDragging(false);
        }}
        onPointerCancel={() => { drag.current = null; setDragging(false); }}
        onLostPointerCapture={() => { drag.current = null; setDragging(false); }}
        onPointerLeave={() => { if (!selectedRef.current && !drag.current?.moved) setHovered(null); }}>
        <div className="gallery-aperture" ref={aperture}><div className="rail-center"><div className="gallery-rail" ref={rail}>
          {projects.map((project, index) => <div key={project.id}
            ref={element => { if (element) slots.current.set(project.id, element); else slots.current.delete(project.id); }}
            className={`frame-slot${hovered === project.id ? ' is-hovered' : ''}`}
            onPointerEnter={event => { if (event.pointerType !== 'touch' && !drag.current?.moved && !selectedRef.current) setHovered(project.id); }}
            onPointerLeave={() => { if (!selectedRef.current) setHovered(value => value === project.id ? null : value); }}>
            <div className="frame-caption" aria-hidden="true"><span>( {project.id} )</span><span>{project.title}<br /><span className="caption-category">{project.category}</span></span></div>
            <article className="frame-surface" ref={element => { if (element) surfaces.current.set(project.id, element); else surfaces.current.delete(project.id); }}>
              <ProjectMedia project={project} asset={manifest[project.id]} preview={galleryReady && worksVisible && hovered === project.id && !blocked && !dragging} detail={selected?.id === project.id && expanded && !closing} reduced={reduced} />
              <button className="frame-hit" aria-label={`${project.id} ${project.title} 상세보기`} tabIndex={galleryReady && !blocked ? 0 : -1} hidden={selected?.id === project.id}
                onClick={() => openProject(project)}
                onFocus={event => { if (!selectedRef.current && event.currentTarget.matches(':focus-visible')) setHovered(project.id); }}
                onBlur={() => { if (!selectedRef.current) setHovered(value => value === project.id ? null : value); }}
                onKeyDown={event => {
                  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); selectAdjacent(index + (event.key === 'ArrowRight' ? 1 : -1)); }
                  if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); selectAdjacent(event.key === 'Home' ? 0 : projects.length - 1); }
                }} />
            </article>
          </div>)}
        </div></div></div>
      </div>
    </div></section>
    <section id="qa" className="interview-section" aria-labelledby="qa-heading">
      <div className="editorial-width">
        <h2 id="qa-heading" className="section-heading editorial-reveal">{siteCopy.qa.heading}</h2>
        <div className="interview-list">{siteCopy.qa.items.map((item, index) => <article className="interview-row editorial-reveal" key={item.category}>
          <div className="interview-index"><span>Q{index + 1}.</span><span>{item.category}</span></div>
          <div className="interview-copy"><h3>{item.question}</h3><div className="interview-answer">{item.answer.split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div></div>
        </article>)}</div>
      </div>
    </section>
    <section id="reference" className="reference-section" aria-labelledby="reference-heading">
      <div className="editorial-width">
        <h2 id="reference-heading" className="section-heading editorial-reveal">REFERENCE</h2>
        <div className="reference-grid">{references.map(reference => <ReferenceFilm key={reference.id} reference={reference} asset={manifest[`reference-${reference.id}`]} disabled={blocked} />)}</div>
      </div>
    </section>
    <section id="contact" className="contact-section" aria-labelledby="contact-heading">
      <div className="contact-copy editorial-reveal"><h2 id="contact-heading">{siteCopy.contact.heading}</h2>
        <div className="contact-address"><span className="contact-label">EMAIL</span>{siteCopy.contact.email ? <a href={`mailto:${siteCopy.contact.email}`}>{siteCopy.contact.email}</a> : <span className="contact-placeholder">이메일을 입력해 주세요.</span>}</div>
        <div className="contact-socials">{siteCopy.contact.instagram && <a href={siteCopy.contact.instagram} target="_blank" rel="noreferrer">INSTAGRAM</a>}{siteCopy.contact.behance && <a href={siteCopy.contact.behance} target="_blank" rel="noreferrer">BEHANCE</a>}</div>
        <button className="back-to-top" onClick={() => goToSection('home')}>BACK TO TOP</button>
      </div>
    </section>
    </main>
    <footer className={`edge-footer${galleryReady ? ' is-protected' : ''}`} inert={blocked}>
      <span className="edge bottom-left">{siteCopy.edges.bottomLeft}</span><button className="edge bottom-right" onClick={() => goToSection('qa')}>{siteCopy.edges.bottomRight}</button>
    </footer>
    <section ref={detail} className={`project-detail${selected ? ' is-open' : ''}${expanded ? ' is-expanded' : ''}${closing ? ' is-closing' : ''}`}
      role={selected ? 'dialog' : undefined} aria-modal={selected ? true : undefined} aria-label={selected ? `${selected.id} ${selected.title}` : undefined} aria-hidden={!selected}>
      <div className="expansion-host" ref={expansionHost} />
      {selected && <>
        <div className="detail-chrome"><button className="edge top-left" onClick={closeProject}>{siteCopy.back}</button><span className="edge top-center">( {selected.id} )</span><button className="edge top-right" onClick={() => setInfoOpen(value => !value)} aria-expanded={infoOpen} aria-controls="project-information">{siteCopy.info}</button></div>
        <section ref={information} id="project-information" className={`project-information${infoOpen ? ' info-visible' : ''}`} inert={!infoOpen || !expanded} aria-hidden={!infoOpen || !expanded}>
          <dl>{metaFields.map(([label, field]) => <div key={field}><dt>{label}</dt><dd>{selected[field]}</dd></div>)}</dl>
        </section>
      </>}
    </section>
  </>;
}
