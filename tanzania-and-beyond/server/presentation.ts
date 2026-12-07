import { approvedTripadvisorWidget } from '../src/tripadvisor-widget';
import { tripadvisorProfile } from '../src/launch-copy';
import { whatsappUrl } from '../src/operations';
import { ApiError, httpsUrl, json } from './http';
import type { PaymentEnv } from './payments';
import { paymentReadiness } from './payments';
import { limitRequest } from './storage';

export interface PresentationEnv extends PaymentEnv {
  WHATSAPP_BUSINESS_NUMBER?: string;
  GOOGLE_ADS_CONVERSION_ID?: string;
  GOOGLE_ANALYTICS_MEASUREMENT_ID?: string;
  GOOGLE_ADS_LEAD_LABEL?: string;
  GOOGLE_ADS_PURCHASE_LABEL?: string;
  GOOGLE_PLACES_API_KEY?: string;
  GOOGLE_PLACE_ID?: string;
  REVIEW_PROFILE_URL?: string;
  TRIPADVISOR_PROFILE_URL?: string;
  TRIPADVISOR_WIDGET_SCRIPT_URL?: string;
  TRIPADVISOR_WIDGET_EMBED_URL?: string;
}

const spanishCountries = new Set('AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE'.split(' '));
const euroCountries = new Set('AD AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MC ME MT NL PT SI SK SM VA XK'.split(' '));
const localCurrencies: Record<string, string> = { GB: 'GBP', CA: 'CAD', AU: 'AUD', TZ: 'TZS' };
const referenceCurrencies = new Set(['AUD', 'CAD', 'EUR', 'GBP', 'TZS']);

function countryFor(request: Request): string | null {
  const geography = (request as Request & { cf?: { country?: string } }).cf;
  const country = (geography?.country ?? request.headers.get('CF-IPCountry'))?.toUpperCase();
  return country && /^[A-Z]{2}$/.test(country) && country !== 'XX' ? country : null;
}

function adsLabel(value?: string): string | null {
  return value && /^[A-Za-z0-9_-]{1,100}$/.test(value) ? value : null;
}

function placesId(env: PresentationEnv): string | null {
  return env.GOOGLE_PLACE_ID && /^[A-Za-z0-9_-]{1,256}$/.test(env.GOOGLE_PLACE_ID)
    ? env.GOOGLE_PLACE_ID : null;
}

export function siteConfig(request: Request, env: PresentationEnv): Response {
  const country = countryFor(request);
  const adsId = env.GOOGLE_ADS_CONVERSION_ID;
  const analytics = env.GOOGLE_ANALYTICS_MEASUREMENT_ID;
  const analyticsId = analytics && /^G-[A-Z0-9]{4,20}$/.test(analytics) ? analytics : null;
  const conversionId = adsId && /^AW-\d{5,20}$/.test(adsId) ? adsId : null;
  return json({
    country,
    whatsappUrl: whatsappUrl(env.WHATSAPP_BUSINESS_NUMBER),
    language: country ? (spanishCountries.has(country) ? 'es' : 'en') : null,
    currency: country ? (euroCountries.has(country) ? 'EUR' : localCurrencies[country] ?? 'USD') : 'USD',
    payments: paymentReadiness(env),
    ads: {
      analyticsId,
      conversionId,
      leadLabel: conversionId ? adsLabel(env.GOOGLE_ADS_LEAD_LABEL) : null,
      purchaseLabel: conversionId ? adsLabel(env.GOOGLE_ADS_PURCHASE_LABEL) : null,
    },
    reviews: {
      enabled: Boolean(placesId(env) && env.GOOGLE_PLACES_API_KEY),
      profileUrl: httpsUrl(env.REVIEW_PROFILE_URL)?.href ?? null,
      tripadvisorWidget: approvedTripadvisorWidget(env.TRIPADVISOR_WIDGET_SCRIPT_URL, env.TRIPADVISOR_WIDGET_EMBED_URL),
      tripadvisorUrl: httpsUrl(env.TRIPADVISOR_PROFILE_URL)?.href ?? tripadvisorProfile,
    },
  });
}

interface PlacesReview {
  text?: { text?: string };
  rating?: number;
  publishTime?: string;
  googleMapsUri?: string;
  visitDate?: { year?: number; month?: number };
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
}

function visitMonth(date?: PlacesReview['visitDate']): string | null {
  const year = date?.year;
  const month = date?.month;
  if (!year || !month || !Number.isInteger(year) || !Number.isInteger(month) || year < 1900 || month < 1 || month > 12) {
    return null;
  }
  return `${year}-${String(month).padStart(2, '0')}`;
}

export async function siteReviews(request: Request, env: PresentationEnv): Promise<Response> {
  const configuredProfile = httpsUrl(env.REVIEW_PROFILE_URL)?.href ?? null;
  const placeId = placesId(env);
  if (!placeId || !env.GOOGLE_PLACES_API_KEY) return json({ reviews: [], profileUrl: configuredProfile });
  await limitRequest(request, env, 'reviews', 30);

  const language = new URL(request.url).searchParams.get('lang') === 'es' ? 'es' : 'en';
  const placeUrl = new URL(`https://places.googleapis.com/v1/places/${placeId}`);
  placeUrl.searchParams.set('languageCode', language);
  try {
    const response = await fetch(placeUrl, {
      headers: {
        'X-Goog-Api-Key': env.GOOGLE_PLACES_API_KEY,
        'X-Goog-FieldMask': 'googleMapsUri,reviews',
      },
      redirect: 'error',
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) throw new Error('Places API responded with an error');
    const place = await response.json() as { googleMapsUri?: string; reviews?: PlacesReview[] };
    const reviews = (Array.isArray(place.reviews) ? place.reviews : []).flatMap((review) => {
      const author = review.authorAttribution?.displayName;
      const authorUrl = httpsUrl(review.authorAttribution?.uri)?.href;
      const authorImage = httpsUrl(review.authorAttribution?.photoUri)?.href;
      const sourceUrl = httpsUrl(review.googleMapsUri)?.href;
      const rating = review.rating;
      const text = review.text?.text;
      if (!author || !authorUrl || !authorImage || !sourceUrl || !text || !rating || rating < 1 || rating > 5) return [];
      return [{
        author, authorUrl, authorImage, sourceUrl, rating, text,
        publishedAt: review.publishTime ?? null,
        visitDate: visitMonth(review.visitDate),
      }];
    });
    return json({ reviews, profileUrl: configuredProfile ?? httpsUrl(place.googleMapsUri)?.href ?? null });
  } catch {
    throw new ApiError(502, 'reviews_unavailable', 'Reviews are temporarily unavailable.');
  }
}

interface RatePayload {
  rates: Record<string, number>;
  asOf: string | null;
}

let rateCache: RatePayload = { rates: { USD: 1 }, asOf: null };
let nextRefresh = 0;

async function refreshRates(): Promise<void> {
  try {
    const response = await fetch('https://api.frankfurter.dev/v2/rates?base=USD&quotes=EUR,GBP,CAD,AUD,TZS', {
      signal: AbortSignal.timeout(3_500),
    });
    if (!response.ok) throw new Error('Exchange rates are unavailable');

    const rows: unknown = await response.json();
    if (!Array.isArray(rows)) throw new Error('Unexpected exchange rate data');

    const today = Date.now();
    const acceptedAfter = today - 7 * 86_400_000;
    const rates: Record<string, number> = { USD: 1 };
    let earliest: string | null = null;
    for (const row of rows) {
      if (
        !row || row.base !== 'USD' || typeof row.quote !== 'string' || !referenceCurrencies.has(row.quote)
        || typeof row.rate !== 'number' || !Number.isFinite(row.rate) || row.rate <= 0
        || typeof row.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.date)
      ) continue;

      const date = Date.parse(row.date);
      if (!Number.isFinite(date) || date < acceptedAfter || date > today + 86_400_000) continue;
      rates[row.quote] = row.rate;
      if (!earliest || row.date < earliest) earliest = row.date;
    }
    if (!earliest) throw new Error('No current exchange rates');
    rateCache = { rates, asOf: earliest };
    nextRefresh = Date.now() + 60 * 60_000;
  } catch {
    nextRefresh = Date.now() + 60_000;
  }
}

export async function siteRates(): Promise<Response> {
  if (Date.now() >= nextRefresh) await refreshRates();
  const fresh = rateCache.asOf && Date.parse(rateCache.asOf) >= Date.now() - 7 * 86_400_000;
  return json(fresh ? rateCache : { rates: { USD: 1 }, asOf: null }, 200, {
    'Cache-Control': fresh ? 'public, max-age=900' : 'public, max-age=60',
  });
}
