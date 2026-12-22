import { ResponsiveImage } from './ResponsiveImage';
import { useEffect, useRef, useState } from 'react';
import { reviewCopy } from '../review-copy';
import { MapPin, Pause, Play } from 'lucide-react';
import { siteCopy } from '../content';
import type { Language } from '../content';
import './hero.css';

const motionLabels = {
  en: { play: 'Play background video', pause: 'Pause background video' },
  es: { play: 'Reproducir el vídeo de fondo', pause: 'Pausar el vídeo de fondo' },
};

export function Hero({ language, onFilm, paused = false }: { language: Language; onFilm: () => void; paused?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const onScreen = useRef(true);
  const dialogPaused = useRef(paused);
  const [playing, setPlaying] = useState(false);
  const [filmVisible, setFilmVisible] = useState(false);
  const copy = siteCopy[language].hero;

  useEffect(() => {
    const element = video.current;
    if (!element) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function applyMotionPreference() {
      if (preference.matches) {
        element?.pause();
        setFilmVisible(false);
      }
    }

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const economical = connection?.saveData || connection?.effectiveType?.includes('2g') || !window.matchMedia('(min-width: 861px)').matches;
    element.src = economical ? '/media/dec17-safari-background-720.mp4' : '/media/dec17-safari-background-1080.mp4';
    const frame = requestAnimationFrame(() => { if (!preference.matches && !dialogPaused.current && onScreen.current) void element.play().catch(() => {}); });
    const visibility = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      onScreen.current = entries[0]?.isIntersecting ?? true;
      if (!onScreen.current) element.pause();
      else if (!dialogPaused.current && !userPaused.current && !preference.matches) void element.play().catch(() => {});
    }) : null;
    visibility?.observe(element);
    preference.addEventListener('change', applyMotionPreference);
    return () => { cancelAnimationFrame(frame); visibility?.disconnect(); preference.removeEventListener('change', applyMotionPreference); };
  }, []);

  useEffect(() => {
    dialogPaused.current = paused;
    const element = video.current;
    if (!element) return;
    if (paused) element.pause();
    else if (onScreen.current && !userPaused.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) void element.play().catch(() => {});
  }, [paused]);

  function togglePlayback() {
    const element = video.current;
    if (!element) return;
    if (element.paused) {
      userPaused.current = false;
      void element.play().catch(() => {});
    } else {
      userPaused.current = true;
      element.pause();
    }
  }

  function openFilm() {
    video.current?.pause();
    onFilm();
  }

  const motionLabel = motionLabels[language][playing ? 'pause' : 'play'];

  return <section className="hero" aria-labelledby="hero-title">
    <ResponsiveImage className="hero-image" src="/media/free-safari-film-poster.webp" alt="Giraffe in an East African wildlife landscape" fetchPriority="high" width="1600" height="900" />
    <video ref={video} id="hero-video" className="hero-image hero-video"
      poster="/media/free-safari-film-poster.webp" preload="none" muted playsInline loop aria-hidden="true" tabIndex={-1}
      data-visible={filmVisible} onPlay={() => setPlaying(true)} onPlaying={() => setFilmVisible(true)}
      onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setFilmVisible(false); }} />
    <div className="container hero-position">
      <div className="hero-copy">
        <div className="eyebrow hero-eyebrow"><span />{copy.eyebrow}</div>
        <h1 id="hero-title">{reviewCopy.hero.title}<br /><em>{reviewCopy.hero.accent}</em></h1>
        <p className="hero-promise">{reviewCopy.hero.promise}</p>
        <p>{reviewCopy.hero.description}</p>
        <div className="hero-buttons">
          <a className="button button-rust" href="#start-planning">{language === 'es' ? 'Planea tu safari' : 'Start Planning Your Safari'}</a>
          <a className="button button-glass" href="/safaris">{language === 'es' ? 'Explora nuestros viajes' : 'Explore Our Journeys'}</a>
          <button className="button button-glass" type="button" onClick={openFilm}>
            <Play size={17} fill="currentColor" aria-hidden="true" />{copy.film}
          </button>
        </div>
      </div>
      <div className="hero-location hero-media-meta">
        <span><MapPin size={16} aria-hidden="true" />{reviewCopy.hero.caption}</span>
        <button className="hero-video-toggle" type="button" aria-label={motionLabel} title={motionLabel}
          aria-controls="hero-video" onClick={togglePlayback}>
          {playing ? <Pause size={19} aria-hidden="true" /> : <Play size={19} aria-hidden="true" />}
        </button>
      </div>
    </div>
  </section>;
}
