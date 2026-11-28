import { useEffect, useRef, useState } from 'react';
import type { Reference } from './data';

export function youtubeEmbed(value: string) {
  try {
    const url = new URL(value), host = url.hostname.toLowerCase();
    const id = host === 'youtu.be' ? url.pathname.slice(1).split('/')[0]
      : ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(host)
        ? url.searchParams.get('v') || url.pathname.split('/').filter(Boolean)[1] : '';
    return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : '';
  } catch { return ''; }
}

export default function ReferenceFilm({ reference, asset, disabled }: {
  reference: Reference; asset?: { video?: string; thumbnail?: string }; disabled: boolean;
}) {
  const root = useRef<HTMLElement>(null), video = useRef<HTMLVideoElement>(null);
  const [playingEmbed, setPlayingEmbed] = useState(false), [failed, setFailed] = useState(false);
  const source = reference.videoSrc || asset?.video, embed = youtubeEmbed(reference.youtubeUrl);
  useEffect(() => { setFailed(false); setPlayingEmbed(false); }, [source, embed]);
  useEffect(() => {
    if (disabled) { video.current?.pause(); setPlayingEmbed(false); }
  }, [disabled]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) { video.current?.pause(); setPlayingEmbed(false); }
    });
    if (root.current) observer.observe(root.current);
    const hidden = () => { if (document.hidden) { video.current?.pause(); setPlayingEmbed(false); } };
    document.addEventListener('visibilitychange', hidden);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', hidden); };
  }, []);
  return <article ref={root} className="reference-item editorial-reveal">
    <div className="reference-frame">
      {source && !failed ? <video ref={video} src={source} poster={asset?.thumbnail} controls playsInline preload="metadata" aria-label={reference.title || reference.label}
        onError={() => setFailed(true)} onPlay={event => document.querySelectorAll('video').forEach(other => { if (other !== event.currentTarget) other.pause(); })} />
        : embed && playingEmbed ? <iframe src={embed} title={reference.title || reference.label} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        : embed ? <button className="reference-play" onClick={() => { document.querySelectorAll('video').forEach(v => v.pause()); setPlayingEmbed(true); }}>{reference.label} / PLAY</button>
        : <span>{reference.label}</span>}
    </div>
    <dl className="reference-meta">
      <div><dt>영상 제목</dt><dd>{reference.title || '추후 입력'}</dd></div>
      <div><dt>제작자</dt><dd>{reference.creator || '추후 입력'}</dd></div>
      <div className="reference-reason"><dt>선정 이유</dt><dd>{reference.reason || '추후 입력'}</dd></div>
    </dl>
  </article>;
}
