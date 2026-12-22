import type { InterfaceCopy } from '../interface-copy';
import { safariFilms } from '../media-films';
export function Film({ copy }: { copy: InterfaceCopy; initialId?: string }) {
  const film = safariFilms[0];
  return <><h2>{film.title}</h2><video controls autoPlay muted loop playsInline preload="metadata" poster={film.poster} aria-label={copy.filmTitle} src={film.src} /><p>{film.description}</p></>;
}
