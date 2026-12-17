import { ResponsiveImage } from '../features/ResponsiveImage';
import { useEffect, useState } from 'react';
import { TripadvisorWidget } from '../features/TripadvisorWidget';
import { Star } from 'lucide-react';
import { siteCopy } from '../content';
import type { Language } from '../content';
import { ui } from '../interface-copy';
import { api } from '../services';
import type { Configuration, Review } from '../services';
import { launchCopy, tripadvisorProfile } from '../launch-copy';
import { reviewCopy } from '../review-copy';

const statusCopy = {
  en: { loading: 'Loading guest reviews…', error: 'Guest reviews are temporarily unavailable.' },
  es: { loading: 'Cargando opiniones…', error: 'Las opiniones no están disponibles en este momento.' },
};

export function ReviewsPage({ language, options, embedded = false }: { language: Language; options?: Configuration['reviews']; embedded?: boolean }) {
  const [listing, setListing] = useState<{ reviews: Review[]; profileUrl?: string }>();
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const words = siteCopy[language];
  const copy = ui[language];

  useEffect(() => {
    if (!options?.enabled) return;
    let current = true;
    setState('loading');
    api<{ reviews: Review[]; profileUrl?: string }>('/api/reviews?lang=' + language).then(result => {
      if (current) { setListing(result); setState('ready'); }
    }).catch(() => { if (current) setState('error'); });
    return () => { current = false; };
  }, [options?.enabled, language]);

  const reviews = state === 'ready' ? listing?.reviews ?? [] : [];
  const profile = listing?.profileUrl || options?.profileUrl;
  return <section className="container page-space reviews" aria-labelledby="reviews-title">
    <div className="page-intro"><span className="eyebrow"><span />{words.reviews.eyebrow}</span>{embedded ? <><h2 id="reviews-title">{reviewCopy.reviews.title}</h2><p>{reviewCopy.reviews.description}</p></> : <h1 id="reviews-title">{words.reviews.title}</h1>}</div>
    {reviews.length ? <div className="review-grid">{reviews.map((item, index) => <article key={item.sourceUrl ?? index} className="review-card">
      <div className="review-author">
        {item.authorImage && <ResponsiveImage src={item.authorImage} alt="" width="40" height="40" referrerPolicy="no-referrer" />}
        {item.authorUrl ? <a href={item.authorUrl} target="_blank" rel="noreferrer">{item.author}</a> : <strong>{item.author}</strong>}
      </div>
      <p className="rating" aria-label={item.rating + ' / 5'}>{Array.from({ length: 5 }, (_, star) => <Star key={star} size={16} fill={star < item.rating ? 'currentColor' : 'none'} aria-hidden="true" />)}</p>
      <p>{item.text}</p>
      {item.visitDate && <p className="fine-print">{copy.visit} {item.visitDate}</p>}
      {item.sourceUrl && <a className="review-source" href={item.sourceUrl} target="_blank" rel="noreferrer">{copy.reviewRead}</a>}
    </article>)}</div> :
      <p role="status">{state === 'loading' ? statusCopy[language].loading : state === 'error' ? statusCopy[language].error : launchCopy.reviewsText}</p>}
    <TripadvisorWidget options={options?.tripadvisorWidget} title={launchCopy.reviewsAction} />
    <div className="reviews-links">
      {profile && <a href={profile} target="_blank" rel="noreferrer">{copy.googleMaps}</a>}
      {<a href={options?.tripadvisorUrl || tripadvisorProfile} target="_blank" rel="noreferrer">{launchCopy.reviewsAction}</a>}
      {reviews.length > 0 && !profile && <span>{copy.googleMaps}</span>}
    </div>
    <a className="button button-outline reviews-return" href="/safaris">{words.hero.explore}</a>
  </section>;
}
