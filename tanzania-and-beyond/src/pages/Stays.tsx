import { MapPin } from 'lucide-react';
import type { Language } from '../content';
import { camps, getCampPath } from '../camps';
import type { Camp } from '../camps';
import { ui } from '../interface-copy';
import { PlanBanner } from '../features/PlanBanner';
import { launchCopy } from '../launch-copy';
import { reviewCopy } from '../review-copy';

const staysCopy = {
  en: {
    eyebrow: 'Accommodation',
    title: 'Safari camps & hotels',
    description: 'Stay under canvas in one of our camps or pair your safari with a lodge or beach hotel selected for your route.',
    ownCamps: 'Our safari camps',
    viewCamp: 'Explore the camp',
    viewStays: 'Explore all stays',
    campChoice: 'Choose a safari camp',
    allStays: 'All camps and hotels',
    campExperience: 'Your stay',
    availability: 'We’ll confirm accommodation and availability for your dates in your safari proposal.',
    hotels: 'Partner lodges & hotels',
    hotelDescription: 'We select properties for your route, travel dates and comfort preferences. Your safari proposal will name the available properties.',
    tentAlt: 'Two beds with patterned covers in a canvas safari tent.',
    categories: [
      { title: 'Highland lodges', description: 'A base in the Karatu area between the Ngorongoro highlands and the northern safari circuit.' },
      { title: 'Safari lodges', description: 'Stays chosen around wildlife drives and travel times between parks.' },
      { title: 'Coastal hotels', description: 'Beach stays in Zanzibar to extend a mainland safari.' },
    ],
  },
  es: {
    eyebrow: 'Alojamiento',
    title: 'Campamentos y hoteles',
    description: 'Duerme en uno de nuestros campamentos o combina tu safari con un lodge o un hotel de playa seleccionado para tu ruta.',
    ownCamps: 'Nuestros campamentos de safari',
    viewCamp: 'Conocer el campamento',
    viewStays: 'Ver todos los alojamientos',
    campChoice: 'Elegir un campamento de safari',
    allStays: 'Todos los campamentos y hoteles',
    campExperience: 'Tu estancia',
    availability: 'Confirmaremos los alojamientos y la disponibilidad para tus fechas en tu propuesta de safari.',
    hotels: 'Lodges y hoteles asociados',
    hotelDescription: 'Elegimos los alojamientos según tu ruta, tus fechas y tus preferencias de comodidad. Tu propuesta indicará los establecimientos disponibles.',
    tentAlt: 'Dos camas con colchas estampadas dentro de una tienda de safari de lona.',
    categories: [
      { title: 'Lodges en las tierras altas', description: 'Alojamientos en la zona de Karatu, entre las tierras altas de Ngorongoro y el circuito de safaris del norte.' },
      { title: 'Lodges de safari', description: 'Alojamientos elegidos según las salidas de safari y los tiempos de viaje entre parques.' },
      { title: 'Hoteles en la costa', description: 'Estancias de playa en Zanzíbar para prolongar un safari en el continente.' },
    ],
  },
};

function CampPhoto({ camp, language }: { camp: Camp; language: Language }) {
  const detail = camp.copy[language];
  return <div className="stay-photo">
    <img {...camp.photo} alt={detail.alt} loading="lazy" />
    <span><MapPin size={15} aria-hidden="true" />{detail.location}</span>
  </div>;
}

export function StayPreview({ language }: { language: Language }) {
  const text = staysCopy[language];
  return <section className="stays" id="stays" aria-labelledby="stays-title">
    <div className="container owned-camp-preview">
      <div className="page-intro">
        <span className="eyebrow"><span />{text.eyebrow}</span>
        <h2 id="stays-title">{reviewCopy.camps.title}</h2><p>{reviewCopy.camps.description}</p>
      </div>
      <div className="lodging-grid camp-grid">{camps.map(camp => <article key={camp.id} className="lodging-card">
        <CampPhoto camp={camp} language={language} />
        <div><h3>{camp.name}</h3><p>{camp.copy[language].summary}</p><div className="camp-actions stay-gallery-cta">
          <a className="button button-green" href={getCampPath(camp.id)}>{text.viewCamp}</a>
        </div></div>
      </article>)}</div>
    </div>
  </section>;
}

export function StaysPage({ language }: { language: Language }) {
  const text = staysCopy[language];
  return <>
    <section className="container page-space" aria-labelledby="stays-page-title">
      <header className="page-intro"><span className="eyebrow"><span />{text.eyebrow}</span>
        <h1 id="stays-page-title">{reviewCopy.camps.title}</h1><p>{reviewCopy.camps.description}</p></header>
      <section className="camp-showcase" aria-labelledby="owned-camps-title">
        <h2 id="owned-camps-title">{text.ownCamps}</h2>
        <div className="lodging-grid camp-grid">
          {camps.map(camp => <article className="lodging-card" key={camp.id}>
            <CampPhoto camp={camp} language={language} />
            <div><h3>{camp.name}</h3><p>{camp.copy[language].summary}</p>
              <a className="button button-outline stay-gallery-cta" href={getCampPath(camp.id)}
                aria-label={`${text.viewCamp} · ${camp.name}`}>{text.viewCamp}</a>
            </div>
          </article>)}
        </div>
      </section>
    </section>
    <section className="stays hotel-showcase" aria-labelledby="partner-hotels-title">
      <div className="container stays-layout">
        <div className="stay-photo"><img src="/media/safari-tent-interior.webp" width="1200" height="800"
          loading="lazy" alt={text.tentAlt} /></div>
        <div className="stay-copy">
          <h2 id="partner-hotels-title">{reviewCopy.camps.tailored}</h2><p>{reviewCopy.camps.tailoredDescription}</p>
          <dl className="hotel-categories">
            {text.categories.map(category => <div className="hotel-category" key={category.title}>
              <dt>{category.title}</dt><dd>{category.description}</dd>
            </div>)}
          </dl>
        </div>
      </div>
    </section>
    <PlanBanner copy={ui[language]} />
  </>;
}

export function CampDetailPage({ language, camp }: { language: Language; camp: Camp }) {
  const text = staysCopy[language];
  const detail = camp.copy[language];
  const copy = ui[language];
  return <>
    <article className="container safari-itinerary camp-detail" aria-labelledby="camp-title">
      <a className="safari-itinerary-back" href="/stays">{text.allStays}</a>
      <img className="itinerary-image" {...camp.photo} alt={detail.alt} fetchPriority="high" />
      <header className="safari-itinerary-header">
        <span className="eyebrow"><MapPin size={15} aria-hidden="true" />{detail.location}</span>
        <h1 id="camp-title">{camp.name}</h1><p>{detail.summary}</p>
        <div className="safari-itinerary-actions"><a className="button button-green" href={'/plan?stay=' + camp.id}>{copy.planAction}</a></div>
      </header>
      <div className="safari-itinerary-content">
        <section className="camp-gallery" aria-labelledby="camp-gallery-title"><h2 id="camp-gallery-title">{launchCopy.camps.gallery}</h2>
          <div className="camp-gallery-grid">{(camp.id === 'land-of-nature-camp' ? [camp.photo.src, '/media/camp-river-landscape.webp'] : [camp.photo.src]).map(src => <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt={camp.name} width="1350" height="760" loading="lazy" /></a>)}</div>
        </section>
        <div className="company-equal-grid camp-detail-grid">{[
          [launchCopy.camps.stay, launchCopy.camps.stayText], [launchCopy.camps.dining, launchCopy.camps.diningText],
          [launchCopy.camps.facilities, launchCopy.camps.facilitiesText], [launchCopy.camps.activities, camp.id === 'land-of-nature-camp' ? launchCopy.camps.serengeti : launchCopy.camps.tarangire],
        ].map(([title, description]) => <section className="page-panel" key={title}><h2>{title}</h2><p>{description}</p></section>)}</div>
        <section aria-labelledby="camp-experience-title">
          <h2 id="camp-experience-title">{text.campExperience}</h2><p>{detail.experience}</p>
          <p className="fine-print sample-note">{text.availability}</p>
        </section>
      </div>
    </article>
    <PlanBanner copy={copy} />
  </>;
}
