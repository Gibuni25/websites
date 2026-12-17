import { useState } from 'react';
import type { InterfaceCopy } from '../interface-copy';
import { safariFilms } from '../media-films';
export function Film({ copy, initialId = 'giraffe' }: { copy: InterfaceCopy; initialId?: string }) {
  const [selected, setSelected] = useState(initialId);
  const film = safariFilms.find(item => item.id === selected) || safariFilms[0];
  return <><h2>{film.title}</h2>
    <video key={film.id} controls autoPlay muted playsInline preload="metadata" poster={film.poster} aria-label={film.title} src={film.src} />
    <p>{film.description}</p><div className="film-selector" aria-label={copy.filmTitle}>{safariFilms.map(item => <button className="button button-outline" type="button" key={item.id} aria-pressed={film.id === item.id} onClick={() => setSelected(item.id)}>{item.title}</button>)}</div>
  </>;
}
