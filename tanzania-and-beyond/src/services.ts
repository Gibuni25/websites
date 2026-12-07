import type { Language } from './content';

export const currencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'TZS'] as const;
export type Currency = (typeof currencies)[number];
export type Rates = Partial<Record<Currency, number>>;

export interface Configuration {
  country: string | null;
  whatsappUrl: string | null;
  language: Language | null;
  currency: Currency;
  payments: { enabled: boolean; mode: 'sandbox' | 'live' | 'demo' };
  ads: { analyticsId?: string | null; conversionId?: string | null; leadLabel?: string | null; purchaseLabel?: string | null };
  reviews: { enabled: boolean; profileUrl?: string; tripadvisorUrl?: string; tripadvisorWidget?: import('./tripadvisor-widget').TripadvisorWidget | null };
}

export interface Review {
  author: string;
  authorUrl?: string;
  authorImage?: string;
  text: string;
  rating: number;
  publishedAt?: string;
  visitDate?: string;
  sourceUrl?: string;
}

export interface Payment {
  id: string;
  status: string;
  amount: number;
  currency: string;
  mode: 'sandbox' | 'live' | 'demo';
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...values: unknown[]) => void;
  }
}

export function getPreference(key: string) {
  try { return localStorage.getItem('tanzania:' + key); } catch { return null; }
}

export function setPreference(key: string, value: string) {
  try { localStorage.setItem('tanzania:' + key, value); } catch { /* Session state still works. */ }
}

export async function api<T>(path: string, data?: object): Promise<T> {
  const response = await fetch(path, data && {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Request failed');
  return response.json() as Promise<T>;
}

export function formatMoney(amount: number, currency: string, language: Language) {
  return new Intl.NumberFormat(language === 'es' ? 'es-ES' : 'en-US', {
    style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    minimumFractionDigits: 0,
  }).format(amount);
}

const configuredTags = new Set<string>();
let pageViewSent = false;

export function configureMeasurement(settings: Configuration['ads'] | undefined, allowed: boolean) {
  const ads = settings?.conversionId;
  const analytics = settings?.analyticsId;
  const id = analytics || ads;
  if (!id) return;

  const denied = { ad_storage: 'denied', analytics_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  const consent = {
    ...denied, ad_storage: allowed && ads ? 'granted' : 'denied',
    analytics_storage: allowed && analytics ? 'granted' : 'denied',
  };
  if (!window.gtag) {
    if (!allowed) return;
    window.dataLayer ??= [];
    window.gtag = function () { window.dataLayer?.push(arguments); };
    window.gtag('consent', 'default', denied);
    window.gtag('js', new Date());
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(script);
  }
  window.gtag('consent', 'update', consent);
  if (!allowed) return;

  const pageLocation = location.origin + location.pathname;
  const pageReferrer = document.referrer ? new URL(document.referrer) : undefined;
  const pageContext = { page_location: pageLocation, page_referrer: pageReferrer ? pageReferrer.origin + pageReferrer.pathname : '' };
  for (const tag of [ads, analytics]) {
    if (!tag || configuredTags.has(tag)) continue;
    window.gtag('config', tag, { ...pageContext, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    configuredTags.add(tag);
  }
  if (analytics && !pageViewSent) {
    window.gtag('event', 'page_view', { ...pageContext, send_to: analytics, page_title: document.title });
    pageViewSent = true;
  }
}

export function reportConversion(settings: Configuration['ads'] | undefined, kind: 'lead' | 'purchase', id: string, payment?: Payment) {
  const preference = 'conversion:' + id;
  if (getPreference('measurement') !== 'yes' || !settings || getPreference(preference) || !window.gtag) return;
  const value = payment ? { value: payment.amount, currency: payment.currency } : {};
  const label = kind === 'lead' ? settings.leadLabel : settings.purchaseLabel;
  const adsDestination = settings.conversionId && label && /^[A-Za-z0-9_-]+$/.test(label)
    ? settings.conversionId + '/' + label : undefined;
  if (adsDestination) window.gtag('event', 'conversion', { send_to: adsDestination, transaction_id: id, ...value });
  if (settings.analyticsId) {
    const details = kind === 'purchase' ? { transaction_id: id, ...value } : {};
    window.gtag('event', kind === 'lead' ? 'generate_lead' : 'purchase', { send_to: settings.analyticsId, ...details });
  }
  if (adsDestination || settings.analyticsId) setPreference(preference, 'sent');
}
