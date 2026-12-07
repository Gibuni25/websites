import { CalendarDays, ChevronDown, Compass, Search, UsersRound } from 'lucide-react';
import type { Language } from '../content';
import { ui } from '../interface-copy';
import { journeyCopy } from '../journeys';
import { monthOptions, travelerCounts, travelStyles } from './trip-preferences';

export function TripFinder({ language }: { language: Language }) {
  const copy = ui[language];
  return <div className="container finder-position">
    <form className="finder" action="/safaris">
      <label className="finder-field"><Compass size={23} /><span><strong>{copy.style}</strong>
        <select aria-label={copy.style} name="style" defaultValue="all">
          {travelStyles.map(item => <option key={item} value={item}>{item === 'all' ? copy.anytime : journeyCopy[language][item]}</option>)}
        </select></span><ChevronDown size={15} className="finder-chevron" /></label>
      <label className="finder-field"><CalendarDays size={22} /><span><strong>{copy.month}</strong>
        <select aria-label={copy.month} name="month" defaultValue="">
          <option value="">{copy.flexible}</option>
          {monthOptions(language).map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select></span><ChevronDown size={15} className="finder-chevron" /></label>
      <label className="finder-field"><UsersRound size={22} /><span><strong>{copy.travelers}</strong>
        <select aria-label={copy.travelers} name="travelers" defaultValue="2">
          {travelerCounts.map(number => <option key={number} value={number}>{number} {number === '1' ? copy.guest : copy.guests}</option>)}
        </select></span><ChevronDown size={15} className="finder-chevron" /></label>
      <button className="button button-green finder-submit"><Search size={19} />{copy.search}</button>
    </form>
  </div>;
}
