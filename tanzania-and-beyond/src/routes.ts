import { activities, countries, destinations } from './discover-data';
import type { Country, Destination } from './discover-data';
import { findJourney, journeys } from './journeys';
import type { SignatureJourney } from './journeys';
import { camps, findCamp } from './camps';
import type { Camp } from './camps';

export const unlistedPaths = ['/staff', '/proposal'] as const;

const simpleRoutes = {
  '/': 'home', '/safaris': 'safaris', '/discover': 'discover', '/destinations': 'destinations',
  '/stays': 'stays', '/activities': 'activities', '/travel-info': 'travelInfo', '/reviews': 'reviews',
  '/about': 'about', '/fleet': 'fleet', '/responsible-travel': 'responsible', '/travel-advisors': 'advisors',
  '/safari-guides': 'safariGuides', '/journal': 'journal', '/trade-resources': 'tradeResources', '/privacy': 'privacy',
  '/contact': 'contact', '/plan': 'plan', '/migration-guide': 'migration', '/accommodation-enquiry': 'accommodationEnquiry',
} as const;

export type Page =
  | { kind: (typeof simpleRoutes)[keyof typeof simpleRoutes] | 'staff' | 'proposal' | 'notFound' }
  | { kind: 'itinerary'; journey: SignatureJourney }
  | { kind: 'destination'; destination: Destination }
  | { kind: 'camp'; camp: Camp }
  | { kind: 'country'; country: Country }
  | { kind: 'experience'; id: string };

export function readPage(pathname: string): Page {
  const path = pathname === '/' ? pathname : pathname.replace(/\/$/, '');
  if (path === '/staff' || path === '/proposal') return { kind: path === '/staff' ? 'staff' : 'proposal' };
  const kind = simpleRoutes[path as keyof typeof simpleRoutes];
  if (kind) return { kind };

  const match = /^\/(safaris|destinations|stays|activities)\/([a-z0-9-]+)$/.exec(path);
  if (!match) return { kind: 'notFound' };
  const [, group, id] = match;
  if (group === 'activities' && activities.some(item => item.id === id)) return { kind: 'experience', id };
  if (group === 'destinations' && Object.hasOwn(countries, id)) return { kind: 'country', country: id as Country };
  if (group === 'safaris') {
    const journey = findJourney(id);
    if (journey) return { kind: 'itinerary', journey };
  }
  if (group === 'destinations') {
    const destination = destinations.find(item => item.id === id);
    if (destination) return { kind: 'destination', destination };
  }
  if (group === 'stays') {
    const camp = findCamp(id);
    if (camp) return { kind: 'camp', camp };
  }
  return { kind: 'notFound' };
}

export function isPagePath(pathname: string): boolean {
  return readPage(pathname).kind !== 'notFound';
}

export const pagePaths = [
  ...Object.keys(simpleRoutes),
  ...Object.keys(countries).map(country => '/destinations/' + country),
  ...activities.map(item => '/activities/' + item.id),
  ...journeys.map(journey => '/safaris/' + journey.id),
  ...destinations.map(destination => '/destinations/' + destination.id),
  ...camps.map(camp => '/stays/' + camp.id),
];
