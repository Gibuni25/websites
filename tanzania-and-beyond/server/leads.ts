import { ApiError, json, normalizeEmail, optionalText, readJson, requireSameOrigin } from './http';
import { limitRequest, requireDB } from './storage';
import { sendInquiryMail } from './inquiry-mail';
import type { MailEnv } from './inquiry-mail';

function dateField(value: unknown): string | null {
  const date = optionalText(value, 10);
  if (!date) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new ApiError(400, 'invalid_date', 'Enter a valid travel date.');
  }
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new ApiError(400, 'invalid_date', 'Enter a valid travel date.');
  }
  return date;
}

function travelerCount(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null;
  const count = typeof value === 'string' && /^\d{1,2}$/.test(value) ? Number(value) : value;
  if (typeof count !== 'number' || !Number.isInteger(count) || count < 1 || count > 99) {
    throw new ApiError(400, 'invalid_traveler_count', 'Enter a group size from 1 to 99.');
  }
  return count;
}

export async function collectLead(request: Request, env: MailEnv, context?: { waitUntil(task: Promise<unknown>): void }): Promise<Response> {
  requireSameOrigin(request);
  await limitRequest(request, env, 'lead', 18);
  const payload = await readJson(request);
  const id = crypto.randomUUID();
  if (payload.website) {
    return json({ id, status: 'received' }, 201);
  }

  const email = normalizeEmail(payload.email);
  const db = requireDB(env);
  if (payload.kind === 'newsletter') {
    await db.prepare(
      'INSERT INTO newsletter_subscriptions (id, email) VALUES (?, ?) ON CONFLICT(email) DO NOTHING',
    ).bind(id, email).run();
    return json({ id, status: 'received' }, 201);
  }
  const accommodation = payload.kind === 'accommodation';
  const trade = payload.kind === 'trade';
  if (payload.kind !== 'inquiry' && !trade && !accommodation) {
    throw new ApiError(400, 'invalid_form', 'Select a valid form.');
  }

  const name = optionalText(payload.name, 120);
  if (!name) {
    throw new ApiError(400, 'missing_name', 'Enter your name.');
  }
  const phone = optionalText(payload.phone, 40);
  if (accommodation && !['land-of-nature-camp', 'tarangire-nature-camp'].includes(String(payload.packageId))) throw new ApiError(400, 'invalid_camp', 'Choose a valid camp.');
  const packageId = accommodation ? 'accommodation:' + (optionalText(payload.packageId, 80) || 'unspecified') : trade ? 'travel-trade' : optionalText(payload.packageId, 100);
  const travelDate = dateField(payload.travelDate);
  const travelers = travelerCount(payload.travelers);
  let message = optionalText(payload.message, trade ? 2200 : 3000);
  if (accommodation && (!travelDate || !travelers || !message)) throw new ApiError(400, 'incomplete_accommodation_enquiry', 'Enter an arrival date, guest count and requirements.');
  if (accommodation) message = 'Accommodation enquiry\n' + (message || '');
  if (trade) {
    const company = optionalText(payload.company, 140);
    const country = optionalText(payload.country, 100);
    const companyWebsite = optionalText(payload.companyWebsite, 300);
    const types: Record<string, string> = { partnership: 'Partnership', rates: 'Trade rates', fam: 'FAM trip', group: 'Client or group safari' };
    if (!company || !country || !message || typeof payload.tradeType !== 'string' || !Object.hasOwn(types, payload.tradeType)) {
      throw new ApiError(400, 'invalid_trade_enquiry', 'Enter your company, country, enquiry type and requirements.');
    }
    if (companyWebsite) {
      try { if (!['http:', 'https:'].includes(new URL(companyWebsite).protocol)) throw new Error(); }
      catch { throw new ApiError(400, 'invalid_website', 'Enter a valid company website address.'); }
    }
    message = ['Travel trade enquiry', 'Company: ' + company, 'Country or market: ' + country, companyWebsite && 'Company website: ' + companyWebsite, 'Enquiry type: ' + types[payload.tradeType], '', message].filter(value => value !== null).join('\n');
  }

  await db.prepare(
    `INSERT INTO safari_inquiries (id, name, email, phone, package_id, travel_date, travelers, message, marketing_consent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(id, name, email, phone, packageId, travelDate, travelers, message, payload.marketingConsent === true ? 1 : 0).run();

  const delivery = sendInquiryMail(env, { id, email, language: payload.language === 'es' ? 'es' : 'en', trade, accommodation })
    .catch(() => console.error('Enquiry email task failed'));
  if (context) context.waitUntil(delivery);
  else await delivery;
  return json({ id, status: 'received' }, 201);
}
