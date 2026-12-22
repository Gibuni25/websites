import { ResponsiveImage } from '../features/ResponsiveImage';
import type { Language } from '../content';
import { activities, countries, destinations } from '../discover-data';
import type { Country } from '../discover-data';
import { countryGuides, migrationSeasons, stayLengths } from '../brief-guides';
import { journeys } from '../journeys';
import { stockPhoto } from '../stock-media';
import { briefDestinationPhotos } from '../brief-media';
import { activityPhotos } from '../supplied-media';

export function CountryPage({ country, language }: { country: Country; language: Language }) {
  const guide = countryGuides[country];
  const related = destinations.filter(item => item.country === country);
  const photo = country === 'tanzania' ? guide.photo : stockPhoto(country === 'kenya' ? 'amboseli-elephants' : country === 'rwanda' ? 'young-gorilla' : 'kibale-chimpanzee-close').file;
  return <article className="container page-space country-guide">
    <a className="safari-itinerary-back" href="/destinations">All destinations</a>
    <div className="guide-hero"><ResponsiveImage src={'/media/' + photo} alt={guide.alt} width="1600" height="1067" fetchPriority="high" /><div><span className="eyebrow">{countries[country][language]}</span><h1>{guide.title}</h1><p>{guide.description}</p></div></div>
    <section className="page-panel"><h2>When to visit</h2><p>{guide.season}</p><p>Every journey can be customised. Our team confirms routes, accommodation, permits and current conditions before booking.</p></section>
    <section><h2>Explore {countries[country][language]}</h2><div className="destination-grid">{related.map(item => <article className="page-panel" key={item.id}><h3><a href={'/destinations/' + item.id}>{item.name[language]}</a></h3><p>{item.summary[language]}</p><a className="text-button" href={'/destinations/' + item.id}>Explore this destination</a></article>)}</div></section>
    <section className="company-equal-grid"><div className="page-panel"><h2>Journeys to make your own</h2><ul>{journeys.filter(journey => journey.destinations.some(id => related.some(place => place.id === id))).map(journey => <li key={journey.id}><a href={'/safaris/' + journey.id}>{journey.name[language]}</a></li>)}</ul><p>Every itinerary is tailored to your dates, interests, accommodation and pace.</p></div><div className="page-panel"><h2>Experiences & practical planning</h2><p>{country === 'tanzania' ? 'Combine private wildlife drives, culture, mountain trekking and the Swahili coast.' : country === 'kenya' ? 'Explore wildlife, conservation landscapes and locally hosted encounters.' : country === 'rwanda' ? 'Ask about gorillas, golden monkeys, forest walks and savannah wildlife.' : 'Bring together gorilla and chimpanzee trekking, wildlife drives and river landscapes.'}</p><a className="text-button" href="/activities">Explore experiences</a><p>Check passport, visa, health, insurance and permit requirements for your nationality and full route.</p><a className="text-button" href={'/travel-info#country-' + country}>Country travel information</a></div></section>
    <a className="button button-green" href={'/plan?interest=' + encodeURIComponent('Travel in ' + countries[country][language])}>Plan Your Safari</a>
  </article>;
}
export function ExperiencePage({ id, language }: { id: string; language: Language }) {
  const experience = activities.find(item => item.id === id)!;
  const photo = activityPhotos[id] || (briefDestinationPhotos[id] ? {file: briefDestinationPhotos[id].file, alt: {en: briefDestinationPhotos[id].alt, es: briefDestinationPhotos[id].alt}} : undefined);
  const forest = ['primates', 'golden-monkeys'].includes(id);
  const coast = ['coast', 'zanzibar-experiences', 'jozani', 'honeymoon'].includes(id);
  const specific: Record<string, string[]> = { 'golden-monkeys': ['volcanoes'], canopy: ['lake-manyara'], 'night-drives': ['lake-manyara'], jozani: ['zanzibar'], cooking: ['arusha-national-park', 'zanzibar'], coffee: ['kilimanjaro', 'arusha-national-park'], education: ['arusha-national-park'], conservation: ['ol-pejeta', 'akagera'], birding: ['lake-nakuru', 'lake-manyara', 'nyungwe'] };
  const destinationIds = specific[id] || (forest ? ['volcanoes', 'bwindi', 'kibale'] : coast ? ['zanzibar'] : id === 'mountain' ? ['kilimanjaro'] : ['serengeti', 'tarangire', 'maasai-mara']);
  const related = journeys.filter(journey => journey.destinations.some(destination => destinationIds.includes(destination)));
  return <article className="container page-space experience-detail">
    <a className="safari-itinerary-back" href="/activities">All experiences</a><span className="eyebrow">{experience.category[language]}</span><h1>{experience.title[language]}</h1>
    {photo && <ResponsiveImage className="experience-hero" src={'/media/' + photo.file} alt={photo.alt[language]} width="1600" height="1067" fetchPriority="high" />}
    <p className="guide-intro">{experience.description[language]}</p>
    {'additionalDescriptions' in experience && experience.additionalDescriptions.map(item => <p key={item.en}>{item[language]}</p>)}
    <div className="company-equal-grid"><section className="page-panel"><h2>Where to experience it</h2><p>These destinations are starting points for a tailored proposal. Availability depends on the particular location and operator.</p><ul>{destinationIds.map(destination => <li key={destination}><a href={'/destinations/' + destination}>{destinations.find(item => item.id === destination)?.name[language]}</a></li>)}</ul></section>
    <section className="page-panel"><h2>Seasons and arrangements</h2><p>{forest ? 'Forest trekking operates throughout the year, subject to permits. Drier periods can make walking easier, but rain is possible at any time. Ask about age limits, fitness and suitable equipment.' : coast ? 'Sea conditions, tides and weather affect coastal activities. Our team will advise on a suitable season and confirm the operator, safety requirements and arrangements.' : 'The best timing depends on your destination and interests. Wildlife movements, weather and park rules influence the final programme. Our team confirms activity availability and any additional costs.'}</p></section></div>
    <section><h2>Journeys to customise</h2><ul>{related.map(journey => <li key={journey.id}><a href={'/safaris/' + journey.id}>{journey.name[language]}</a></li>)}</ul></section>
    {id === 'migration' && <p><a className="button button-outline" href="/migration-guide">Explore the migration seasonal guide</a></p>}
    <a className="button button-green" href={'/plan?activity=' + id}>Plan this experience</a>
  </article>;
}
export function DestinationPractical({ id, country }: { id: string; country: Country }) {
  return <section className="destination-practical"><h2>Plan your visit</h2><div className="company-equal-grid">
    <section className="page-panel"><h3>When to visit</h3><p>{countryGuides[country].season}</p></section>
    <section className="page-panel"><h3>Recommended stay</h3><p>{stayLengths[id] || 'Allow 2–3 nights as a starting point, adjusted to your interests and onward route.'}</p><p>Travel time and arrival arrangements are considered separately.</p></section>
    <section className="page-panel"><h3>Experiences</h3><p>Choose activities around your interests, fitness and travel companions. Local rules, permits and operating conditions determine what can be included.</p><a href="/activities">Explore experiences</a></section>
    <section className="page-panel"><h3>Where to stay</h3><p>We select suitable camps, lodges or hotels around your route, comfort preferences and budget. Your proposal confirms the properties, room types and availability.</p><a href="/stays">Explore accommodation</a></section>
  </div>{id === 'serengeti' || id === 'maasai-mara' ? <p><a href="/migration-guide">Follow the Great Migration through the seasons</a></p> : null}</section>;
}
export function MigrationPage() {
  return <article className="container page-space"><a href="/activities/migration">Great Migration experience</a><h1>The Great Migration, through the seasons</h1><p>A year-round cycle of rain, fresh grazing and movement connects the Serengeti and Maasai Mara. These periods are a planning guide, not a wildlife timetable.</p><div className="destination-grid">{migrationSeasons.map(([period, area, description]) => <section className="page-panel" key={period}><span className="eyebrow">{period}</span><h2>{area}</h2><p>{description}</p></section>)}</div><p>We adapt routes to the season and the latest local information. Herd locations, calving dates and river crossings cannot be guaranteed.</p><a className="button button-green" href="/plan?activity=migration">Plan a migration safari</a></article>;
}
