import type { Language } from '../content';
import { journeyStyles } from '../journeys';
import type { JourneyStyle } from '../journeys';

export type TravelStyle = JourneyStyle | 'all';

export const travelStyles: readonly TravelStyle[] = ['all', ...journeyStyles];
export const travelerCounts = Array.from({ length: 12 }, (_, index) => String(index + 1));

export function monthOptions(language: Language) {
  const now = new Date();
  const format = new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return Array.from({ length: 18 }, (_, index) => {
    const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() + index, 1));
    return { value: date.toISOString().slice(0, 7), label: format.format(date) };
  });
}

export function readTripPreferences(search: string) {
  const query = new URLSearchParams(search);
  const style = travelStyles.find(item => item === (query.get('style') === 'short' ? 'family' : query.get('style'))) ?? 'all';
  const month = monthOptions('en').find(item => item.value === query.get('month'))?.value ?? '';
  const travelers = travelerCounts.find(item => item === query.get('travelers')) ?? '2';
  return { style, month, travelers };
}

export function tripPath(path: string, preferences: ReturnType<typeof readTripPreferences>, safari?: string) {
  const query = new URLSearchParams();
  if (preferences.style !== 'all') query.set('style', preferences.style);
  if (preferences.month) query.set('month', preferences.month);
  if (preferences.travelers !== '2') query.set('travelers', preferences.travelers);
  if (safari) query.set('safari', safari);
  return query.size ? path + '?' + query.toString() : path;
}
