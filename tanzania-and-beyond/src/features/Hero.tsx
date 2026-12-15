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

export function Hero({ language, onFilm }: { language: Language; onFilm: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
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

    element.src = window.matchMedia('(min-width: 861px)').matches ? '/media/free-safari-film.mp4' : '/media/free-safari-film-mobile.mp4';
    if (!preference.matches) void element.play().catch(() => {});
    preference.addEventListener('change', applyMotionPreference);
    return () => preference.removeEventListener('change', applyMotionPreference);
  }, []);

  function togglePlayback() {
    const element = video.current;
    if (!element) return;
    if (element.paused) {
      void element.play().catch(() => {});
    } else {
      element.pause();
    }
  }

  function openFilm() {
    video.current?.pause();
    onFilm();
  }

  const motionLabel = motionLabels[language][playing ? 'pause' : 'play'];

  return <section className="hero" aria-labelledby="hero-title">
    <img className="hero-image" src="/media/brief-migration-vehicle-1600.webp" alt="Safari vehicle among migrating herds" fetchPriority="high" width="1600" height="900" />
    <video ref={video} id="hero-video" className="hero-image hero-video" src="/media/free-safari-film.mp4"
      poster="/media/brief-migration-vehicle-1600.webp" preload="none" muted playsInline loop aria-hidden="true" tabIndex={-1}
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
          <a className="button button-glass" href="/safaris">{copy.explore}</a>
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
