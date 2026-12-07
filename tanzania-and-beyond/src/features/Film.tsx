import type { InterfaceCopy } from '../interface-copy';

export function Film({ copy }: { copy: InterfaceCopy }) {
  return <><h2>{copy.filmTitle}</h2>
    <video controls autoPlay muted playsInline preload="metadata" poster="/media/free-safari-film-poster.webp" aria-label={copy.filmTitle} src="/media/free-safari-film.mp4" />
    <p>{copy.filmDescription}</p>
  </>;
}
