import { ResponsiveImage } from '../features/ResponsiveImage';
import { Binoculars, Compass, MapPin, MoonStar, Trees, Heart, Coffee, Sunset, Leaf, GraduationCap } from 'lucide-react';
import { siteCopy } from '../content';
import type { Language } from '../content';
import { briefDestinationPhotos } from '../brief-media';
import { DestinationPractical } from './Guides';
import { activities, countries, destinations, discoverCopy } from '../discover-data';
import type { Country, Destination } from '../discover-data';
import { PlanBanner } from '../features/PlanBanner';
import { ui } from '../interface-copy';
import { journeys } from '../journeys';
import { iconicDestinationIds, destinationInspiration, iconicPhotos, destinationReasons } from '../iconic-destinations';
import { activityPhotos, mediaSources, safariGallery } from '../supplied-media';
import { stockPhoto, stockDestinations } from '../stock-media';

const discoverySections = [
  { href: '/destinations', key: 'destinations', image: 'guest-river-crossing-1600.webp', width: 1350, height: 760 },
  { href: '/stays', key: 'stays', image: 'safari-tent-interior.webp', width: 1200, height: 800 },
  { href: '/activities', key: 'activities', image: 'brief-elephant-safari-guests-1600.webp', width: 1600, height: 1067 },
  { href: '/travel-info', key: 'travel', image: 'brief-travel-essentials-1600.webp', width: 1600, height: 1067 },
] as const;
const featuredPlaces = iconicDestinationIds;
const countryOrder = Object.keys(countries) as Country[];

function DiscoverShortcuts({ language }: { language: Language }) {
  const copy = discoverCopy[language];
  return <div className="discovery-shortcuts">{discoverySections.map(item => {
    const photo = item;
    return <a key={item.href} href={item.href} className="discovery-shortcut">
      <ResponsiveImage src={'/media/' + photo.image} width={photo.width} height={photo.height}
        alt={item.key === 'activities' ? 'Guests watching elephants from a safari vehicle' : item.key === 'travel' ? 'Travel essentials: map, camera and binoculars' : ''} loading="lazy" />
      <strong>{copy[item.key]}</strong>
    </a>;
  })}</div>;
}

export function ExplorePreview({ language }: { language: Language }) {
  const copy = discoverCopy[language];
  return <section className="discover-preview natural-photo-sample">
    <div className="container page-space">
      <div className="page-intro"><h2>{copy.discover}</h2><p>{copy.discoverIntro}</p></div>
      <DiscoverShortcuts language={language} />
    </div>
  </section>;
}

export function DiscoverPage({ language }: { language: Language }) {
  const copy = discoverCopy[language];
  return <>
    <section className="container page-space scenic-page" aria-labelledby="discover-title">
      <div className="page-intro scenic-intro scenic-discover"><h1 id="discover-title">{copy.discover}</h1><p>{copy.discoverIntro}</p></div>
      <DiscoverShortcuts language={language} />
      <div className="discover-highlighted">
        <h2>{language === 'es' ? 'Destinos emblemáticos de África Oriental' : 'Iconic East African destinations'}</h2>
        <p>{language === 'es' ? 'Encuentra tu inspiración entre las llanuras de Tanzania y Kenia y los bosques de Ruanda y Uganda.' : 'Find your inspiration, from Tanzania and Kenya’s open plains to the forests of Rwanda and Uganda.'}</p>
        <div className="destination-grid iconic-destination-grid">{featuredPlaces.map(id => {
          const destination = destinations.find(place => place.id === id);
          return destination && <DestinationCard key={id} destination={destination} language={language} />;
        })}</div>
      </div>
    </section>
    <PlanBanner copy={ui[language]} />
  </>;
}

function DestinationCard({ destination, language }: { destination: Destination; language: Language }) {
  const copy = discoverCopy[language];
  const href = '/destinations/' + destination.id;
  const stock = stockDestinations[destination.id] ? stockPhoto(stockDestinations[destination.id]) : undefined;
  const photo = stock ? { ...stock, alt: stock.alt.en } : briefDestinationPhotos[destination.id] || iconicPhotos[destination.id];
  const image = photo?.file || destination.image;
  return <article className={'destination-card' + (destination.image ? ' destination-with-photo' : '')}>
    {image && <a className="destination-photo" href={href} aria-label={destination.name[language]}>
      <ResponsiveImage src={'/media/' + image} width="850" height="540" alt={language === 'en' ? photo?.alt || destination.name.en : destination.name.es} loading="lazy" style={{ objectPosition: photo?.position }} />
    </a>}
    <div className="destination-card-content">
      <span className="eyebrow">{countries[destination.country][language]}</span>
      <h3><a href={href}>{destination.name[language]}</a></h3>
      <p>{destinationInspiration[destination.id]?.[language] || destination.summary[language]}</p>
      {destinationReasons[destination.id] && <details className="destination-reasons">
        <summary>{language === 'es' ? 'Por qué lo destacamos' : 'Why we highlight it'}</summary>
        {destinationReasons[destination.id][language].map(reason => <p key={reason}>{reason}</p>)}
      </details>}
      <a className="text-button" href={href} aria-label={copy.explore + ' · ' + destination.name[language]}>{copy.explore}</a>
    </div>
  </article>;
}

export function DestinationsPage({ language }: { language: Language }) {
  const copy = discoverCopy[language];
  return <section className="container page-space scenic-page" aria-labelledby="destination-catalogue-title">
    <div className="page-intro scenic-intro scenic-destinations"><a className="safari-itinerary-back" href="/discover">{copy.discover}</a>
      <h1 id="destination-catalogue-title">{copy.destinations}</h1><p>{copy.destinationsIntro}</p></div>
    <nav className="travel-topic-links" aria-label={copy.allCountries}>{countryOrder.map(country =>
      <a key={country} href={'#' + country}>{countries[country][language]}</a>,
    )}</nav>
    {countryOrder.map(country => <section className="destination-country" key={country} id={country} aria-labelledby={'country-' + country}>
      <h2 id={'country-' + country}><a href={'/destinations/' + country}>{countries[country][language]}</a></h2>
      <div className="destination-grid">{destinations.filter(item => item.country === country).map(item =>
        <DestinationCard key={item.id} destination={item} language={language} />,
      )}</div>
    </section>)}
  </section>;
}

export function DestinationDetailPage({ language, destination }: { language: Language; destination: Destination }) {
  const copy = discoverCopy[language];
  const stock = stockDestinations[destination.id] ? stockPhoto(stockDestinations[destination.id]) : undefined;
  const photo = stock ? { ...stock, alt: stock.alt.en } : briefDestinationPhotos[destination.id] || iconicPhotos[destination.id];
  const image = photo?.file || destination.image;
  const exactRelated = journeys.filter(journey => (journey.destinations as readonly string[]).includes(destination.id));
  const countryIds = destinations.filter(item => item.country === destination.country).map(item => item.id);
  const related = exactRelated.length ? exactRelated : journeys.filter(journey => journey.destinations.some(id => countryIds.includes(id)));
  return <article className="container page-space destination-detail-page" aria-labelledby="destination-title">
    <div className="page-intro">
      <a className="safari-itinerary-back" href={'/destinations#' + destination.country}>{copy.allDestinations}</a>
      <h1 id="destination-title">{destination.name[language]}</h1><p>{destination.summary[language]}</p>
    </div>
    <div className={image ? 'detail-layout' : 'detail-layout detail-layout-text'}>
      {image && <figure className="detail-image destination-detail-photo">
        <ResponsiveImage src={'/media/' + image} width="1200" height="760" alt={language === 'en' ? photo?.alt || destination.name.en : destination.name.es} fetchPriority="high" style={{ objectPosition: photo?.position }} />
        {destination.id === 'arusha-national-park' && <figcaption className="fine-print">{language === 'es' ? 'Monte Meru visto desde Arusha.' : 'Mount Meru seen from Arusha.'}</figcaption>}
      </figure>}
      <section className="page-panel detail-panel">
        {destinationInspiration[destination.id] && <><h2>{language === 'es' ? 'Por qué visitarlo' : 'Why visit?'}</h2><p>{destinationInspiration[destination.id][language]}</p></>}
        <h2>{copy.highlights}</h2>
        <ul className="detail-highlights">{destination.highlights.map(item => <li key={item.en}>{item[language]}</li>)}</ul>
        <div className="detail-actions">
          <a className="button button-green" href={'/plan?destination=' + destination.id}>{copy.planHere}</a>
          <a className="text-button" href={destination.source} target="_blank" rel="noreferrer">{copy.destinationSource}</a>
        </div>
      </section>
    </div>
    {destinationReasons[destination.id] && <section className="destination-why-section" aria-labelledby="destination-why-title">
      <h2 id="destination-why-title">{language === 'es' ? 'Qué hace especial a este destino' : 'What makes this destination special'}</h2>
      <div className="destination-why-grid">{destinationReasons[destination.id][language].map(reason => <div className="page-panel" key={reason}><p>{reason}</p></div>)}</div>
    </section>}
    <DestinationPractical id={destination.id} country={destination.country} />
    {related.length > 0 && <section className="discover-highlighted" aria-labelledby="destination-journeys">
      <h2 id="destination-journeys">{language === 'es' ? 'Safaris en este destino' : (exactRelated.length ? 'Journeys that visit this destination' : 'Journeys to customise for this region')}</h2>
      <ul>{related.map(journey => <li key={journey.id}><a href={'/safaris/' + journey.id}>{journey.name[language]}</a></li>)}</ul>
    </section>}
  </article>;
}

export function ActivitiesPage({ language }: { language: Language }) {
  const copy = discoverCopy[language];
  return <>
    <section className="container page-space scenic-page" aria-labelledby="activities-title">
      <div className="page-intro scenic-intro scenic-activities"><a className="safari-itinerary-back" href="/discover">{copy.discover}</a>
        <h1 id="activities-title">{copy.activities}</h1><p>{copy.activitiesIntro}</p>
        <p>{language === 'es' ? 'Consulta qué actividades se pueden organizar en tus fechas. Las condiciones y los permisos varían según el lugar.' : 'Ask what can be arranged for your dates. Conditions and permits vary by location.'}</p>
      </div>
      <div className="destination-grid">{activities.map(item => {
        const supplied = activityPhotos[item.id] || (briefDestinationPhotos[item.id] ? { ...briefDestinationPhotos[item.id], alt: {en: briefDestinationPhotos[item.id].alt, es: briefDestinationPhotos[item.id].alt} } : undefined);
        const illustrated = ['canopy', 'night-drives', 'honeymoon', 'bush-breakfast', 'sundowners', 'conservation', 'education'].includes(item.id);
        const image = illustrated ? undefined : supplied?.file || ('image' in item ? item.image : undefined);
        const fullSource = image?.startsWith('free-') ? image.replace('-1600.webp', '-original.webp') : image;
        const ActivityIcon = ({canopy: Trees, 'night-drives': MoonStar, honeymoon: Heart, 'bush-breakfast': Coffee, sundowners: Sunset, conservation: Leaf, education: GraduationCap} as Record<string, typeof Trees>)[item.id] || Leaf;
        return <article className="destination-card activity-card" id={item.id} key={item.id}>
        {image && <a className="destination-photo" href={'/media/' + fullSource} target="_blank" rel="noreferrer" aria-label={(language === 'es' ? 'Abrir foto: ' : 'Open photo: ') + item.title[language]}><ResponsiveImage {...mediaSources(image)} width="1600" height="1067" alt={supplied?.alt[language] || item.title[language]} style={{ objectPosition: supplied?.position }} loading="lazy" decoding="async" /></a>}
        {illustrated && <div className="activity-illustration" data-activity={item.id}><ActivityIcon size={58} strokeWidth={1.2} aria-hidden="true" /><span>{item.category[language]}</span></div>}
        <div className="destination-card-content">
          <span className="eyebrow"><Binoculars size={16} aria-hidden="true" />{item.category[language]}</span>
          <h2><a href={'/activities/' + item.id}>{item.title[language]}</a></h2>
          <p>{item.description[language]}</p>
          {'additionalDescriptions' in item && item.additionalDescriptions.map(description => <p key={description.en}>{description[language]}</p>)}
          <a className="text-button" href={'/activities/' + item.id}>{language === 'es' ? 'Explorar experiencia' : 'Explore this experience'}</a>
        </div>
      </article>})}</div>
      <section className="activity-gallery" aria-labelledby="activity-gallery-title">
        <h2 id="activity-gallery-title">{language === 'es' ? 'Momentos que inspiran tu safari' : 'Moments to inspire your safari'}</h2>
        <p>{language === 'es' ? 'Fauna, paisajes y pequeños detalles para inspirar un viaje a tu medida. Los avistamientos varían según la temporada y las condiciones.' : 'Wildlife, landscapes and small details to inspire a journey shaped around you. Sightings vary with season and conditions.'}</p>
        <div className="activity-gallery-grid">{safariGallery.map(photo => {
          const original = { file: photo.fullFile, width: photo.width, height: photo.height };
          return <figure key={photo.file}>
          <a href={'/media/' + original.file} target="_blank" rel="noreferrer" aria-label={(language === 'es' ? 'Abrir fotografía completa: ' : 'Open full-size photo: ') + photo.alt[language]}>
            <ResponsiveImage src={'/media/' + photo.file} srcSet={`/media/${photo.file.replace('-1600.webp', '-800.webp')} 800w, /media/${photo.file} 1600w`} sizes="(max-width: 680px) 100vw, 50vw" alt={photo.alt[language]} width={original.width} height={original.height} loading="lazy" decoding="async" />
          </a>
          <figcaption>{photo.alt[language]} <span>{language === 'es' ? 'Ver imagen completa' : 'View full image'}</span></figcaption>
        </figure>})}</div>
      </section>
      <div className="detail-actions activity-sources">
        <a className="text-button" href="https://www.tanzaniaparks.go.tz/tourism/activities">{language === 'es' ? 'Actividades en los parques nacionales' : 'Tanzania National Parks activities'}</a>
        <a className="text-button" href="https://www.tanzaniatourism.com/destination/zanzibar-island">{language === 'es' ? 'Información turística de Zanzíbar' : 'Zanzibar visitor information'}</a>
      </div>
    </section>
    <PlanBanner copy={ui[language]} />
    <div className="container discover-next"><a className="text-button" href="/safaris"><Compass size={17} aria-hidden="true" />{siteCopy[language].hero.explore}</a></div>
  </>;
}
