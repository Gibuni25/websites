import { ResponsiveImage } from '../features/ResponsiveImage';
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
    ownCamps: 'Two signature safari camps',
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
    ownCamps: 'Dos campamentos de safari exclusivos',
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
    <ResponsiveImage {...camp.photo} alt={detail.alt} loading="lazy" />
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
      <div className="destination-grid accommodation-preview-categories">{[
        ['Safari lodges & tented camps', 'Independent and affiliated accommodation selected for your wildlife route.'],
        ['Forest & mountain retreats', 'A suitable base for trekking and time in the highlands.'],
        ['Indian Ocean hideaways', 'Coastal stays to complete a personalised East African journey.'],
      ].map(([title, description]) => <article className="page-panel" key={title}><h3>{title}</h3><p>{description}</p><a href="/stays">Explore accommodation choices</a></article>)}</div>
      <h3 className="signature-camp-label">Our two signature camps, within a wider choice</h3>
      <div className="lodging-grid camp-grid">{camps.map(camp => <article key={camp.id} className="lodging-card">
        <CampPhoto camp={camp} language={language} />
        <div><h3>{camp.name}</h3><p>{camp.copy[language].summary}</p><div className="camp-actions stay-gallery-cta">
          <a className="button button-green" href={getCampPath(camp.id)}>{text.viewCamp}</a>
        </div></div>
      </article>)}</div>
      <div className="company-actions"><a className="button button-outline" href="/stays">{reviewCopy.nav.camps}</a></div>
    </div>
  </section>;
}

export function StaysPage({ language }: { language: Language }) {
  const text = staysCopy[language];
  return <>
    <section className="container page-space" aria-labelledby="stays-page-title">
      <header className="page-intro"><span className="eyebrow"><span />{text.eyebrow}</span>
        <h1 id="stays-page-title">{reviewCopy.nav.camps}</h1><p>{reviewCopy.camps.description}</p></header>
      <section className="accommodation-choice" aria-labelledby="accommodation-choice-title">
        <h2 id="accommodation-choice-title">{reviewCopy.camps.tailored}</h2>
        <p>{reviewCopy.camps.tailoredDescription}</p>
        <div className="company-equal-grid accommodation-options">{[
          ['Tented safari camps', 'Canvas bedrooms bring the sounds of the bush closer. Choose camps around your wildlife route, season and comfort preferences.'],
          ['Safari lodges', 'Explore lodge options near wildlife areas, with facilities and room arrangements confirmed individually in your proposal.'],
          ['Beach retreats', 'Add Zanzibar’s coast to your safari, from quiet beach stays to time exploring Stone Town.'],
          ['Forest retreats', 'Choose a convenient base for Rwanda and Uganda’s forest experiences, considering trekking access and travel time.'],
          ['Exclusive retreats', 'Ask about more private settings and personalised arrangements. Dining, facilities and exclusive-use availability require confirmation.'],
          ['Family accommodation', 'Tell us children’s ages and your preferred room layout. Family rooms and connecting accommodation are confirmed by property.'],
        ].map(([title, description]) => <article className="page-panel" key={title}><h3>{title}</h3><p>{description}</p><a href={'/plan?interest=' + encodeURIComponent(title)}>Discuss this accommodation style</a></article>)}</div>
      </section>
      <section className="camp-showcase" aria-labelledby="owned-camps-title">
        <p>Exceptional journeys deserve exceptional places to stay. From intimate tented camps to wilderness lodges, mountain retreats and Indian Ocean hideaways, accommodation complements your journey, interests and preferred travel style.</p>
        <h2 id="owned-camps-title">{text.ownCamps}</h2><p>Our affiliated hospitality collection, Land of Nature Camps &amp; Lodges, includes Land of Nature Camp in the Serengeti and Tarangire Nature Camp. Tanzania &amp; Beyond owns these two camps. Both are options within a wider accommodation portfolio; your safari can use other suitable properties.</p>
        <div className="lodging-grid camp-grid">
          {camps.map(camp => <article className="lodging-card" key={camp.id}>
            <CampPhoto camp={camp} language={language} />
            <div><h3>{camp.name}</h3><p>{camp.copy[language].summary}</p>
              <a className="button button-outline stay-gallery-cta" href={getCampPath(camp.id)}
                aria-label={`${text.viewCamp} · ${camp.name}`}>{text.viewCamp}</a>
              <p><a href={camp.id === 'land-of-nature-camp' ? 'https://landofnaturecamps.com/' : 'https://tarangirenaturecamp.com/'} target="_blank" rel="noreferrer">Visit the independent camp website</a></p>
              <a className="text-button" href={'/accommodation-enquiry?stay=' + camp.id}>Accommodation enquiry</a>
            </div>
          </article>)}
        </div>
      </section>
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
      <ResponsiveImage className="itinerary-image" {...camp.photo} alt={detail.alt} fetchPriority="high" />
      <header className="safari-itinerary-header">
        <span className="eyebrow"><MapPin size={15} aria-hidden="true" />{detail.location}</span>
        <h1 id="camp-title">{camp.name}</h1><p>{detail.summary}</p>
        <div className="safari-itinerary-actions"><a className="button button-green" href={'/accommodation-enquiry?stay=' + camp.id}>{copy.planAction}</a></div>
      </header>
      <div className="safari-itinerary-content">
        <section className="camp-gallery" aria-labelledby="camp-gallery-title"><h2 id="camp-gallery-title">{launchCopy.camps.gallery}</h2>
          <div className="camp-gallery-grid">{(camp.id === 'land-of-nature-camp' ? ['/media/dec17-land-of-nature-lounge.webp', '/media/camp-river-landscape.webp', '/media/visual-guide-land-of-nature-camp-team-1600.webp', '/media/visual-guide-land-of-nature-kitchen-team-1600.webp'] : ['/media/dec17-tarangire-tent.webp', '/media/visual-guide-tarangire-double-interior-1600.webp']).map(src => <a key={src} href={src} target="_blank" rel="noreferrer"><ResponsiveImage src={src} alt={src.includes('kitchen-team') ? 'Land of Nature Camp kitchen team' : src.includes('camp-team') ? 'Land of Nature Camp hospitality team and guests outside the main building' : src.includes('double-interior') ? 'Beds and seating inside a tent at Tarangire Nature Camp' : camp.name} width="1350" height="760" loading="lazy" /></a>)}</div>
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
