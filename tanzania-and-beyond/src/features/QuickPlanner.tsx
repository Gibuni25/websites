import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Language } from '../content';
import { ui } from '../interface-copy';
import { submitTripEnquiry } from './TripPlanner';
import { reviewCopy } from '../review-copy';
import { MessageCircle } from 'lucide-react';

const labels = {
  en: {
    title: 'Start Planning Your Safari', intro: 'Tell us when you’d like to travel. Your enquiry is free.',
    country: 'Country of residence', date: 'Preferred arrival date', full: 'Add more trip details',
  },
  es: {
    title: 'Planea tu safari', intro: 'Dinos cuándo te gustaría viajar. La consulta es gratuita.',
    country: 'País de residencia', date: 'Fecha de llegada preferida', full: 'Añadir detalles del viaje',
  },
};

export function QuickPlanner({ language, onSuccess, whatsapp, idPrefix = 'quick-planner' }: { language: Language; onSuccess: (id: string) => void; whatsapp?: string | null; idPrefix?: string }) {
  const copy = ui[language];
  const words = labels[language];
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [reference, setReference] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    try {
      const result = await submitTripEnquiry(new FormData(event.currentTarget), language);
      setReference(result.id);
      onSuccess(result.id);
    } catch {
      setStatus('error');
    }
  }
  return <section className="quick-planner page-panel" id={idPrefix === 'quick-planner' ? 'start-planning' : idPrefix} aria-labelledby={idPrefix + '-title'}>
    <h2 id={idPrefix + '-title'}>{words.title}</h2>
    {reference ? <div role="status"><p><strong>{copy.leadSuccess}</strong></p><p>{copy.reference} {reference}</p></div> : <>
      <p className="quick-planner-intro">{words.intro}</p>
      <form className="form-grid" onSubmit={submit}>
        <label className="wide">{copy.name}<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label className="wide">{copy.email}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label className="quick-planner-paired"><span>{reviewCopy.planner.phone}</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
        <label className="quick-planner-paired"><span>{words.country}</span><input name="country" autoComplete="country-name" maxLength={100} /></label>
        <label className="wide">{words.date}<input name="arrival" type="date" /></label>
      <label>Approximate duration (days)<input name="duration" type="number" min="1" max="60" inputMode="numeric" /></label>
      <label className="check-label"><input name="flexibleDates" type="checkbox" />My dates are flexible</label>
        <label className="bot-field" aria-hidden="true">Website<input tabIndex={-1} name="website" autoComplete="off" /></label>
        <details className="wide fine-print form-privacy"><summary>{copy.leadNote}</summary><p>{copy.privacyText}</p><a href="/privacy">Read the full privacy notice</a></details>
        {status === 'error' && <p className="form-error wide" role="alert">{copy.error}</p>}
        <button className="button button-green wide" disabled={status === 'sending'}>{status === 'sending' ? copy.sending : copy.submit}</button>
      </form>
      <a className="text-button quick-planner-link" href="/plan">{words.full}</a>
      {whatsapp && <a className="button button-outline quick-whatsapp" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17} />{reviewCopy.planner.chat}</a>}
    </>}
  </section>;
}
