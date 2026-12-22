import { ResponsiveImage } from './ResponsiveImage';
import { countryGuides } from '../brief-guides';
import { countries } from '../discover-data';
import type { Country } from '../discover-data';
import { activityPhotos } from '../supplied-media';
import { stockPhoto } from '../stock-media';
import { journalArticles } from '../visual-guide-content';

export function CountryCards() {
  return <section className="container page-space" aria-labelledby="four-countries-title"><div className="section-head"><div><span className="eyebrow">Four countries. Your own journey.</span><h2 id="four-countries-title">Discover East Africa</h2><p>Distinct landscapes, remarkable wildlife and a welcome shaped by the people who call them home.</p></div><a className="button button-outline" href="/destinations">All destinations</a></div><div className="country-editorial-grid">{(Object.keys(countryGuides) as Country[]).map(country => {const guide = countryGuides[country]; return <article className="country-editorial-card" key={country}><a href={'/destinations/'+country}><ResponsiveImage src={'/media/'+guide.photo} alt={guide.alt} width="1600" height="1067" loading="lazy" /><div><span className="eyebrow">{countries[country].en}</span><h3>{guide.title}</h3><p>{guide.description}</p><span className="text-button">Explore {countries[country].en}</span></div></a></article>;})}</div></section>;
}
export function ExperienceHighlights() {
  const items = [
    ['migration','The Great Migration','Follow a year-round wildlife story shaped by rain and fresh grazing.'],
    ['primates','Gorillas & primates','Plan a forest encounter in Rwanda or Uganda, subject to permits.'],
    ['family','Private & family safaris','A personal pace, thoughtful guiding and room for everyone’s interests.'],
    ['photography','Wildlife photography','Patient game drives and flexible time to work with the light.'],
    ['mountain','Kilimanjaro adventures','A carefully prepared mountain journey with time to acclimatise.'],
    ['zanzibar-experiences','Zanzibar & the Indian Ocean','Beach time, Swahili heritage and island experiences.'],
    ['culture','Culture & community','Respectful encounters arranged with local hosts.'],
    ['honeymoon','Romance & special moments','Combine private wildlife days with an unhurried escape.'],
    ['balloon','Something extraordinary','Ask about a sunrise balloon safari and other optional experiences.'],
  ];
  const photos = {
    migration: activityPhotos.migration,
    primates: stockPhoto('kibale-chimpanzee'),
    family: stockPhoto('safari-roof-guests'),
    photography: activityPhotos.photography,
    mountain: stockPhoto('kilimanjaro-trekkers'),
    'zanzibar-experiences': stockPhoto('zanzibar-snorkelling'),
    culture: activityPhotos.coffee,
    honeymoon: { file: 'dec17-land-of-nature-lounge.webp', alt: { en: 'Land of Nature Camp', es: 'Land of Nature Camp' } },
    balloon: activityPhotos.balloon,
  };
  return <section className="container page-space" aria-labelledby="experience-highlights-title"><div className="section-head"><div><span className="eyebrow">Make the journey yours</span><h2 id="experience-highlights-title">Experiences Worth Travelling For</h2></div><a className="button button-outline" href="/activities">All experiences</a></div><div className="visual-experience-grid">{items.map(([id,title,text])=>{const photo=photos[id as keyof typeof photos];return <article className="page-panel experience-photo-card" key={id}><a className="experience-highlight-photo" href={'/activities/'+id}><ResponsiveImage src={'/media/'+photo.file} alt={photo.alt.en} width="1600" height="1067" loading="lazy" /></a><div className="experience-highlight-copy"><h3><a href={'/activities/'+id}>{title}</a></h3><p>{text}</p><a className="text-button" href={'/activities/'+id}>Explore this experience</a></div></article>;})}</div></section>;
}
export function GuidesFleetPreview() {
  return <section className="container page-space guide-fleet-preview" aria-labelledby="guiding-preview-title"><div><span className="eyebrow">People & preparation</span><h2 id="guiding-preview-title">The People Who Bring East Africa to Life</h2><p>Knowledgeable local guiding and thoughtful planning make the difference between simply seeing a place and understanding it. Tell us your interests and preferred language; we confirm the right arrangements for your dates.</p><div className="detail-actions"><a className="button button-green" href="/safari-guides">Meet our guiding approach</a><a className="button button-outline" href="/fleet">Explore our safari fleet</a></div></div><figure><ResponsiveImage src="/media/fleet-december-img-8297-1600.webp" alt="Tanzania & Beyond company safari vehicles" width="1600" height="1067" loading="lazy" /><figcaption>Our actual company fleet, ready for an East African journey.</figcaption></figure></section>;
}
export function JournalPreview() {
  return <section className="container page-space" aria-labelledby="journal-preview-title"><div className="section-head"><div><span className="eyebrow">Safari Journal</span><h2 id="journal-preview-title">Stories, Insights &amp; Inspiration from East Africa</h2></div><a className="button button-outline" href="/journal">Explore the journal</a></div><div className="visual-experience-grid">{journalArticles.slice(0,3).map(article=><article key={article.id} className="page-panel"><h3><a href={'/journal#'+article.id}>{article.title}</a></h3><p>{article.introduction}</p><a href={'/journal#'+article.id} className="text-button">Read the planning guide</a></article>)}</div></section>;
}
