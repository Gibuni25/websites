import { JourneyPlanning } from '../features/JourneyPlanning';
import { ResponsiveImage } from '../features/ResponsiveImage';
import { useEffect, useState } from 'react';
import { Clock3, MapPin, Minus, Plus } from 'lucide-react';
import type { Language } from '../content';
import { destinations } from '../discover-data';
import { travelStyles } from '../features/trip-preferences';
import type { TravelStyle } from '../features/trip-preferences';
import { journeys, journeyCopy } from '../journeys';
import type { SignatureJourney } from '../journeys';
import type { ItineraryDetails } from '../operations';
import { api } from '../services';
import { SafariTerms } from '../features/SafariTerms';
import { SignatureItinerary } from '../features/SignatureItinerary';
import { signatureDocument } from '../signature-document';
import { reviewCopy } from '../review-copy';
import { stockPhoto } from '../stock-media';
import { journeyPhotos, mediaSources } from '../supplied-media';
import '../styles/safaris.css';

const previewCopy = {
  en: { preview: 'Preview', itinerary: 'View Full Itinerary', quote: 'Customize This Safari', tarangire: 'Tarangire National Park',
    bannerAlt: 'Sunset over the woodland surrounding Tarangire Nature Camp' },
  es: { preview: 'Vista previa', itinerary: 'Ver itinerario', quote: 'Pedir presupuesto', tarangire: 'Parque Nacional de Tarangire',
    bannerAlt: 'Atardecer sobre el bosque que rodea Tarangire Nature Camp' },
};

export function getSafariPath(id: string) {
  return '/safaris/' + id;
}

export function journeyImage(journey: SignatureJourney) {
  return journeyPhotos[journey.id]?.file || ('image' in journey && journey.image) || destinations.find(place => place.id === journey.destinations[0])?.image || 'fleet-land-cruisers.webp';
}

type SafariListProps = {
  language: Language;
  filter: TravelStyle;
  onFilterChange: (filter: TravelStyle) => void;
  itineraryHref: (journey: SignatureJourney) => string;
};

function SafariCatalogueIntro({ language }: { language: Language }) {
  const copy = previewCopy[language];
  const journey = journeyCopy[language];
  return <header className="page-backdrop safari-backdrop">
    <ResponsiveImage className="page-backdrop-image" src={'/media/' + stockPhoto('tarangire-elephant').file} width="1600" height="1071" alt={stockPhoto('tarangire-elephant').alt.en} fetchPriority="high" />
    <div className="container">
      <div className="page-intro">
        <span className="eyebrow"><MapPin size={17} aria-hidden="true" />{copy.tarangire}</span>
        <h1 id="safari-title">{journey.title}</h1>
        <p>{journey.intro}</p>
      </div>
    </div>
  </header>;
}

function JourneyCard({ journey, language, href, expanded, standalone, onToggle }: {
  journey: SignatureJourney; language: Language; href: string; expanded: boolean;
  standalone: boolean; onToggle: () => void;
}) {
  const copy = journeyCopy[language];
  const labels = previewCopy[language];
  const Heading = standalone ? 'h2' : 'h3';
  const image = journeyImage(journey);
  const name = journey.name[language];
  const duration = journey.days + (language === 'es' ? ' días' : ' days');
  const prefix = standalone ? 'catalogue-' : 'featured-';
  const previewId = prefix + journey.id + '-preview';
  const previewLabelId = previewId + '-label';
  const ToggleIcon = expanded ? Minus : Plus;
  const quoteQuery = new URLSearchParams(href.split('?')[1]);
  quoteQuery.set('safari', journey.id);

  return <article className="card journey-card" data-expanded={expanded}>
    <Heading className="journey-card-heading">
      <button className="journey-card-toggle" type="button" aria-expanded={expanded} aria-controls={previewId}
        aria-label={labels.preview + ' · ' + name + ' · ' + duration} onClick={onToggle}>
        <span className="card-image">
          <ResponsiveImage {...mediaSources(image)} alt={journeyPhotos[journey.id]?.alt[language] || ''} loading="lazy" width="1600" height="1067" />
          <span className="duration"><Clock3 size={15} aria-hidden="true" />{duration}</span>
        </span>
        <span className="journey-card-title">{name}<span className="journey-card-toggle-icon"><ToggleIcon size={17} aria-hidden="true" /></span></span>
      </button>
    </Heading>
    <div className="card-content">
      <p>{journey.idea[language]}</p>
      <div className="journey-preview" id={previewId} aria-labelledby={previewLabelId} aria-hidden={!expanded} role="region" inert={!expanded}>
        <div className="journey-preview-inner">
          <div className="journey-preview-body">
            <strong id={previewLabelId}>{copy.onThisJourney}</strong>
            <ul className="journey-place-list">
              {journey.destinations.map(id => {
                const place = destinations.find(item => item.id === id);
                return place && <li key={id}><a href={'/destinations/' + id}><MapPin size={15} aria-hidden="true" />{place.name[language]}</a></li>;
              })}
            </ul>
          </div>
        </div>
      </div>
      <div className="card-bottom">
        <a className="button button-outline" href={href} aria-label={labels.itinerary + ' · ' + name}>{labels.itinerary}</a>
        <a className="text-button journey-quote-link" href={'/plan?' + quoteQuery.toString()}
          aria-label={labels.quote + ' · ' + name}>{labels.quote}</a>
      </div>
    </div>
  </article>;
}

export function SafariPackages({ language, filter, onFilterChange, itineraryHref, standalone = false }: SafariListProps & { standalone?: boolean }) {
  const [expandedJourney, setExpandedJourney] = useState<string>();
  const copy = journeyCopy[language];
  const highlightedIds = ['tanzania-classic', 'kenya-tanzania', 'rwanda-tanzania'];
  const featured = highlightedIds.flatMap(id => journeys.filter(journey => journey.id === id));
  const visible = standalone ? journeys.filter(journey => filter === 'all' || journey.style === filter) : featured;

  return <section className={standalone ? 'container safaris safari-catalogue' : 'container safaris'} id="safaris" aria-labelledby="safari-title">
    {standalone ? <div className="filter-list" role="group" aria-label={copy.title}>
      {travelStyles.map(item => <button key={item} type="button" aria-pressed={filter === item} onClick={() => {
        setExpandedJourney(undefined);
        onFilterChange(item);
      }}>{copy[item]}</button>)}
    </div> : <div className="section-head package-head">
      <div><h2 id="safari-title">{reviewCopy.safaris.title}</h2><p>{reviewCopy.safaris.description}</p></div>
      <a className="button button-outline" href="/safaris">{copy.all}</a>
    </div>}
    <SafariTerms language={language} />
    <div className="trip-grid journey-grid">{visible.map(journey => <JourneyCard key={journey.id} journey={journey}
      href={itineraryHref(journey)} language={language} standalone={standalone} expanded={expandedJourney === journey.id}
      onToggle={() => setExpandedJourney(current => current === journey.id ? undefined : journey.id)} />)}</div>
    <p className="fine-print sample-note">{copy.note}</p>
  </section>;
}

export function SafariCatalogue(props: SafariListProps) {
  return <>
    <SafariCatalogueIntro language={props.language} />
    <SafariPackages {...props} standalone />
    <section className="container page-panel migration-explainer"><p>{reviewCopy.safaris.migration}</p></section>
  </>;
}

export function SafariItinerary({ journey, language, planHref, catalogueHref }: {
  journey: SignatureJourney; language: Language; planHref: string; catalogueHref: string;
}) {
  const copy = journeyCopy[language];
  const image = journeyImage(journey);
  const signature = signatureDocument[journey.id as keyof typeof signatureDocument];
  const [details, setDetails] = useState<ItineraryDetails | null>(null);
  useEffect(() => {
    let current = true;
    api<{ details: ItineraryDetails | null }>('/api/itinerary?journey=' + encodeURIComponent(journey.id))
      .then(result => { if (current) setDetails(result.details); })
      .catch(() => { /* The sample journey is already available. */ });
    return () => { current = false; };
  }, [journey.id]);
  return <article className="container safari-itinerary" aria-labelledby="itinerary-title">
    <a className="safari-itinerary-back" href={catalogueHref}>{copy.back}</a>
    <div className="journey-image">
      <ResponsiveImage className="itinerary-image" {...mediaSources(image, '(max-width: 660px) 100vw, 55vw')} width="1600" height="1067" alt={journeyPhotos[journey.id]?.alt[language] || ''} fetchPriority="high" />
    </div>
    <header className="safari-itinerary-header">
      <h1 id="itinerary-title">{journey.name[language]}</h1>
      <p>{journey.idea[language]}</p>
      <div className="itinerary-meta"><span><Clock3 size={16} aria-hidden="true" />{journey.days} {language === 'es' ? 'días orientativos' : 'suggested days'}</span></div>
      {signature && <p className="fine-print">{signature.duration}</p>}
      <SafariTerms language={language} />
      <div className="safari-itinerary-actions"><a className="button button-green" href={planHref}>{copy.enquire}</a></div>
    </header>
    <div className="safari-itinerary-content">
      <JourneyPlanning journey={journey} />
      <section aria-labelledby="journey-places-title">
        <h2 id="journey-places-title">{copy.onThisJourney}</h2>
        <ul className="journey-place-list">
          {journey.destinations.map(id => {
            const place = destinations.find(destination => destination.id === id);
            return place && <li key={id}><a href={'/destinations/' + id}><MapPin size={16} aria-hidden="true" />{place.name[language]}</a></li>;
          })}
        </ul>
      </section>
      {signature ? <SignatureItinerary id={journey.id} language={language} planHref={planHref} /> : details ? <section className="page-panel itinerary-operations" aria-labelledby="published-itinerary">
        <h2 id="published-itinerary">{language === 'es' ? 'Itinerario' : 'Itinerary'}</h2>
        <p className="operations-copy">{language === 'es' ? details.planEs : details.planEn}</p>
      </section> : <p className="fine-print">{copy.note}</p>}
    </div>
  </article>;
}
