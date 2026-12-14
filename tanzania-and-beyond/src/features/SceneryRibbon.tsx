import type { Language } from '../content';
import { stockPhoto } from '../stock-media';

const scenes = [
  { id: 'kilimanjaro', photo: 'kilimanjaro-elephant-scene', en: 'Kilimanjaro & wildlife', es: 'Kilimanjaro y fauna', alt: 'Elephant family on the savannah with Mount Kilimanjaro in the background' },
  { id: 'mount-kenya', photo: 'mount-kenya-region-rhino', en: 'Mount Kenya region', es: 'Región del Monte Kenia', alt: 'Rhinoceros in Nanyuki, in the Mount Kenya region; the mountain is not visible' },
  { id: 'volcanoes', photo: 'young-gorilla', en: 'Rwanda’s mountain gorillas', es: 'Gorilas de montaña de Ruanda', alt: 'Young mountain gorilla among green vegetation in Kinigi, Rwanda' },
];
export function SceneryRibbon({ language }: { language: Language }) {
  return <section className="scenery-ribbon natural-photo-sample" aria-labelledby="scenery-title"><div className="container">
    <h2 id="scenery-title">{language === 'es' ? 'Paisajes de África Oriental' : 'Scenes from East Africa'}</h2>
    <div className="scenery-grid">{scenes.map(scene => {
      const photo = stockPhoto(scene.photo);
      return <a className="scenery-card" key={scene.id} href={'/destinations/' + scene.id}>
        <img src={'/media/' + photo.file} srcSet={'/media/' + photo.smallFile + ' 800w, /media/' + photo.file + ' 1600w'} sizes="(max-width:540px) 92vw, 32vw" width="1600" height={Math.round(1600 * photo.height / photo.width)} alt={scene.alt} loading="lazy" />
        <strong>{scene[language]}</strong>
      </a>;
    })}</div>
  </div></section>;
}
