import { ResponsiveImage } from './ResponsiveImage';
import type { Language } from '../content';
import { stockPhoto } from '../stock-media';

const supplied = [
  { file: 'guest-local-cooking-1600.webp', alt: 'Guests sharing a cooking experience with a local host' },
  { file: 'brief-three-cheetahs-1600.webp', alt: 'Three cheetahs together on a grassy rise' },
];
const stock = ['kilimanjaro-elephant-scene', 'lioness-cub', 'stone-town-walk', 'savanna-sundowners'].map(id => {
  const photo = stockPhoto(id); return { file: photo.file, alt: photo.alt.en };
});
const moments = [...supplied, ...stock,
  { file: 'guest-crater-landscape-1600.webp', alt: 'Rainbow and changing light over a volcanic crater landscape' },
  { file: stockPhoto('ngorongoro-young-lions').file, alt: stockPhoto('ngorongoro-young-lions').alt.en },
];
export function SceneryRibbon({ language }: { language: Language }) {
  return <section className="scenery-ribbon moments-gallery" aria-labelledby="scenery-title"><div className="container">
    <h2 id="scenery-title">{language === 'es' ? 'Momentos que se quedan contigo' : 'Moments That Stay With You'}</h2>
    <p>{language === 'es' ? 'La belleza salvaje y los encuentros inolvidables de África Oriental.' : 'The wild beauty, remarkable people and unforgettable encounters that make East Africa unlike anywhere else.'}</p>
    <div className="moments-grid">{moments.map((photo, index) => <figure key={photo.file} className={index === 0 ? 'moment-lead' : ''}>
      <a href={'/media/' + photo.file} target="_blank" rel="noreferrer" aria-label={'View full photograph: ' + photo.alt}><ResponsiveImage src={'/media/' + photo.file} alt={photo.alt} width="1600" height="1067" loading="lazy" /></a>
      <figcaption>{photo.alt}</figcaption>
    </figure>)}</div>
  </div></section>;
}
