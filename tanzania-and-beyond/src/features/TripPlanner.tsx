import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { Language } from '../content';
import { countries, destinations } from '../discover-data';
import type { Country } from '../discover-data';
import type { InterfaceCopy } from '../interface-copy';
import { findJourney, journeys } from '../journeys';
import { api } from '../services';
import { monthOptions, travelerCounts } from './trip-preferences';
import { reviewCopy } from '../review-copy';

const preferenceCopy = {
  en: {
    country: 'Country of residence (optional)', destination: 'Destination (optional)',
    chooseDestination: 'Help me choose', budget: 'Estimated budget per person in USD (optional)',
    chooseBudget: 'I’m still deciding',
  },
  es: {
    country: 'País de residencia (opcional)', destination: 'Destino (opcional)',
    chooseDestination: 'Ayúdame a elegir', budget: 'Presupuesto estimado por persona en USD (opcional)',
    chooseBudget: 'Aún por decidir',
  },
};

const budgets = [
  { id: 'under-2000', en: 'Under 2,000', es: 'Menos de 2.000' },
  { id: '2000-3499', en: '2,000–3,499', es: '2.000–3.499' },
  { id: '3500-4999', en: '3,500–4,999', es: '3.500–4.999' },
  { id: '5000-7499', en: '5,000–7,499', es: '5.000–7.499' },
  { id: '7500-plus', en: '7,500 or more', es: '7.500 o más' },
];

const destinationCountries = Object.keys(countries) as Country[];
const notesLimit = 2600;

function enquiryMessage(values: FormData): string | undefined {
  const rawCountry = values.get('country');
  const country = typeof rawCountry === 'string' ? rawCountry.trim().slice(0, 100) : '';
  const destination = destinations.find(item => item.id === values.get('destination'));
  const budget = budgets.find(item => item.id === values.get('budget'));
  const adults = values.get('adults');
  const children = values.get('children');
  const accommodation = values.get('accommodation');
  const rawNotes = values.get('message');
  const notes = typeof rawNotes === 'string' ? rawNotes.trim().slice(0, notesLimit) : '';
  const preferences = [
    country && 'Country of residence: ' + country,
    values.get('flexibleDates') === 'on' && 'Dates are flexible',
    /^\d{1,2}$/.test(String(values.get('duration'))) && Number(values.get('duration')) > 0 && Number(values.get('duration')) <= 60 && 'Approximate duration (days): ' + values.get('duration'),
    destination && 'Destination: ' + destination.name.en,
    budget && 'Estimated budget (USD per person): ' + budget.en,
    adults && 'Adults: ' + adults,
    children && 'Children: ' + children,
    ['comfort', 'premium', 'luxury'].includes(String(accommodation)) && 'Accommodation preference: ' + accommodation,
  ].filter(Boolean).join('\n');
  return [preferences, notes].filter(Boolean).join('\n\n') || undefined;
}

export function submitTripEnquiry(values: FormData, language: Language) {
  const month = values.get('month');
  const arrival = values.get('arrival');
  const travelers = values.get('adults') ? Number(values.get('adults')) + Number(values.get('children') || 0) : values.get('travelers');
  const websiteLanguage = document.documentElement.lang;
  const message = [enquiryMessage(values), /^[a-z]{2}$/.test(websiteLanguage) ? 'Website language: ' + websiteLanguage : undefined].filter(Boolean).join('\n\n');
  return api<{ id: string }>('/api/leads', {
    kind: 'inquiry', language, name: values.get('name'), email: values.get('email'), phone: values.get('phone'),
    packageId: values.get('package') || undefined,
    travelDate: arrival || (month ? month + '-01' : undefined),
    travelers: travelers ? Number(travelers) : undefined, message,
    marketingConsent: values.get('marketing') === 'on', website: values.get('website'),
  });
}

export function TripPlanner({ copy, language, initialTrip, initialDestination, initialInterest, initialMonth, initialTravelers, onSuccess }: {
  copy: InterfaceCopy; language: Language; initialTrip?: string; initialDestination?: string;
  initialInterest?: string; initialMonth: string; initialTravelers: string;
  onSuccess: (id: string) => void;
}) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [reference, setReference] = useState('');
  const preferences = preferenceCopy[language];
  const selectedTrip = findJourney(initialTrip ?? null)?.id ?? '';
  const selectedDestination = destinations.find(item => item.id === initialDestination)?.id ?? '';
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    const values = new FormData(event.currentTarget);
    try {
      const result = await submitTripEnquiry(values, language);
      setReference(result.id);
      onSuccess(result.id);
    } catch { setStatus('error'); }
  }
  if (reference) return <div className="form-success" role="status"><Check size={32} /><h2>{copy.leadSuccess}</h2><p>{copy.leadSuccessCopy}</p><strong>{copy.reference} {reference}</strong></div>;
  return <><h2>{copy.planAction}</h2>
    <form className="form-grid" onSubmit={submit}>
      <label>{copy.name}<input name="name" autoComplete="name" required maxLength={100} /></label>
      <label>{copy.email}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>{reviewCopy.planner.phone}<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
      <label>{preferences.country}<input name="country" autoComplete="country-name" maxLength={100} /></label>
      <label>{copy.package}<select name="package" defaultValue={selectedTrip}><option value="">{copy.noPackage}</option>
        {journeys.map(journey => <option key={journey.id} value={journey.id}>{journey.name[language]}</option>)}</select></label>
      <label>{preferences.destination}<select name="destination" defaultValue={selectedDestination}>
        <option value="">{preferences.chooseDestination}</option>
        {destinationCountries.map(country => <optgroup key={country} label={countries[country][language]}>
          {destinations.filter(item => item.country === country).map(item => <option key={item.id} value={item.id}>{item.name[language]}</option>)}
        </optgroup>)}
      </select></label>
      <label>{copy.month}<select name="month" defaultValue={initialMonth}><option value="">{copy.flexible}</option>
        {monthOptions(language).map(month => <option key={month.value} value={month.value}>{month.label}</option>)}</select></label>
      <label>{reviewCopy.planner.accommodation}<select name="accommodation" defaultValue=""><option value="">{reviewCopy.planner.decide}</option>{(['comfort', 'premium', 'luxury'] as const).map(key => <option value={key} key={key}>{reviewCopy.planner[key]}</option>)}</select></label>
      <label>{reviewCopy.planner.adults}<select name="adults" defaultValue={initialTravelers}>{travelerCounts.map(number => <option key={number}>{number}</option>)}</select></label>
      <label>{reviewCopy.planner.children}<select name="children" defaultValue="0">{Array.from({ length: 11 }, (_, index) => <option key={index}>{index}</option>)}</select></label>
      <label>Approximate duration (days)<input name="duration" type="number" min="1" max="60" inputMode="numeric" /></label>
      <label className="check-label"><input name="flexibleDates" type="checkbox" />My dates are flexible</label>
      <label className="wide">{preferences.budget}<select name="budget" defaultValue="">
        <option value="">{preferences.chooseBudget}</option>
        {budgets.map(budget => <option key={budget.id} value={budget.id}>{budget[language]}</option>)}
      </select></label>
      <label className="wide">{copy.notes}<textarea name="message" rows={3} placeholder={copy.notesPlaceholder}
        defaultValue={initialInterest?.slice(0, notesLimit)} maxLength={notesLimit} /></label>
      <label className="check-label wide"><input name="marketing" type="checkbox" />{copy.consentMarketing}</label>
      <label className="bot-field" aria-hidden="true">Website<input tabIndex={-1} name="website" autoComplete="off" /></label>
      <details className="wide fine-print form-privacy"><summary>{copy.leadNote}</summary><p>{copy.privacyText}</p><a href="/privacy">Read the full privacy notice</a></details>
      {status === 'error' && <p className="form-error wide" role="alert">{copy.error}</p>}
      <button className="button button-green wide" disabled={status === 'sending'}>{status === 'sending' ? copy.sending : copy.submit}</button>
    </form></>;
}
