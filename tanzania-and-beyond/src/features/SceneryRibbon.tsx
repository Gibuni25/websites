import type { Language } from '../content';
import { destinations } from '../discover-data';
import { stockPhoto, stockDestinations } from '../stock-media';

const sceneIds = ['kilimanjaro', 'mount-kenya', 'kigali'];

export function SceneryRibbon({ language }: { language: Language }) {
  return <section className="scenery-ribbon" aria-labelledby="scenery-title">
    <div className="container">
      <h2 id="scenery-title">{language === 'es' ? 'Paisajes de África Oriental' : 'Scenes from East Africa'}</h2>
      <div className="scenery-grid">
        {sceneIds.map(id => {
          const scene = destinations.find(place => place.id === id);
          if (!scene?.image) return null;
          return <a className="scenery-card" key={id} href={'/destinations/' + id}>
            <img src={'/media/' + scene.image} width="960" height="640" alt="" loading="lazy" style={{ objectPosition: stockPhoto(stockDestinations[id]).position }} />
            <strong>{scene.name[language]}</strong>
          </a>;
        })}
      </div>
    </div>
  </section>;
}
