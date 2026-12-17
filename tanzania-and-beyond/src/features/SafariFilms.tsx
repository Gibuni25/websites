import { ResponsiveImage } from './ResponsiveImage';
import { Play } from 'lucide-react';
import { safariFilms } from '../media-films';
export function SafariFilms({ onPlay }: { onPlay: (id: string) => void }) {
  return <section className="container safari-films-section page-space" aria-labelledby="safari-films-title"><div className="page-intro"><span className="eyebrow">Safari films</span><h2 id="safari-films-title">A window into the wild</h2><p>Take a moment to watch East Africa in motion.</p></div>
    <div className="safari-films-grid">{safariFilms.map(film => <button className="safari-film-card" type="button" key={film.id} onClick={() => onPlay(film.id)} aria-label={'Watch ' + film.title}>
      <span className="safari-film-poster"><ResponsiveImage src={film.poster} width="1280" height="720" alt="" loading="lazy" decoding="async" /><span className="film-play-mark"><Play size={24} fill="currentColor" /></span></span><span className="film-card-label"><strong>{film.title}</strong><small>{film.quality}</small></span>
    </button>)}</div>
  </section>;
}
