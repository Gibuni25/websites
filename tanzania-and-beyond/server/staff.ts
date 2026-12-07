import { findJourney } from '../src/journeys';
import { leadStatuses, settlementCurrencies } from '../src/operations';
import type { ItineraryDetails, SeasonalRate, SettlementCurrency, SharedProposal, StaffLead, StaffProposal } from '../src/operations';
import { requireOperator } from './authorization';
import { ApiError, json, optionalText, readJson, requireSameOrigin } from './http';
import { paymentReadiness } from './payments';
import type { PaymentEnv } from './payments';
import { limitRequest, requireDB } from './storage';
import type { StorageEnv } from './types';

export interface StaffEnv extends PaymentEnv {
  STAFF_ADMIN_TOKEN?: string;
}

const isId = (id: unknown): id is string => typeof id === 'string' && /^[a-f0-9-]{36}$/.test(id);
const unavailable = () => new ApiError(404, 'not_found', 'This record is unavailable.');
const invalid = () => new ApiError(400, 'invalid_details', 'Check the required fields and try again.');
const epoch = () => Math.floor(Date.now() / 1000);
const validMinor = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n > 0 && n <= 1_000_000_000;

function requiredText(value: unknown, max: number) {
  const text = optionalText(value, max);
  if (!text) throw invalid();
  return text;
}

export async function staffLeads(request: Request, env: StaffEnv) {
  await requireOperator(request, env, env.STAFF_ADMIN_TOKEN, 'staff', 15);
  const cursor = new URL(request.url).searchParams.get('before') || '';
  if (cursor && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\|[a-f0-9-]{36}$/.test(cursor)) throw invalid();
  const [date, id] = cursor.split('|');
  const { results } = await requireDB(env).prepare(
    `SELECT i.id, i.name, i.email, i.phone, i.package_id, i.travel_date, i.travelers, i.message, i.created_at,
            coalesce(w.status, 'new') AS status, coalesce(w.notes, '') AS notes, r.status AS receipt, a.status AS alert
     FROM safari_inquiries i LEFT JOIN enquiry_workflow w ON w.inquiry_id = i.id
     LEFT JOIN inquiry_mail r ON r.inquiry_id = i.id AND r.kind = 'receipt'
     LEFT JOIN inquiry_mail a ON a.inquiry_id = i.id AND a.kind = 'alert'
     WHERE ? = '' OR i.created_at < ? OR (i.created_at = ? AND i.id < ?)
     ORDER BY i.created_at DESC, i.id DESC LIMIT 26`,
  ).bind(cursor, date, date, id ?? '').all<StaffLead>();
  const leads = results.slice(0, 25);
  const last = leads.at(-1);
  return json({ leads, next: last && results.length > leads.length ? last.created_at + '|' + last.id : null });
}

export async function updateLead(request: Request, env: StaffEnv) {
  await requireOperator(request, env, env.STAFF_ADMIN_TOKEN, 'staff', 15);
  const { id, status, notes } = await readJson(request);
  if (!isId(id) || !leadStatuses.some(value => value === status)) throw invalid();
  const result = await requireDB(env).prepare(
    `INSERT INTO enquiry_workflow (inquiry_id, status, notes)
     SELECT id, ?, ? FROM safari_inquiries WHERE id = ?
     ON CONFLICT(inquiry_id) DO UPDATE SET status = excluded.status, notes = excluded.notes, updated_at = CURRENT_TIMESTAMP`,
  ).bind(status as string, optionalText(notes, 3000) ?? '', id).run();
  if (!result.meta.changes) throw unavailable();
  return json({ saved: true });
}

type ItineraryRow = Omit<ItineraryDetails, 'rates' | 'published'> & { rates_json: string; published: number };

async function loadItinerary(journey: string, env: StorageEnv, onlyPublished: boolean) {
  if (!findJourney(journey)) throw unavailable();
  const row = await requireDB(env).prepare(
    `SELECT plan_en AS planEn, plan_es AS planEs, rates_json, published, revision
     FROM itinerary_details WHERE journey_id = ? AND (? = 0 OR published = 1)`,
  ).bind(journey, onlyPublished ? 1 : 0).first<ItineraryRow>();
  if (!row) return null;
  return {
    planEn: row.planEn, planEs: row.planEs, rates: JSON.parse(row.rates_json) as SeasonalRate[],
    published: Boolean(row.published), revision: row.revision,
  };
}

export async function publicItinerary(request: Request, env: StorageEnv) {
  const id = new URL(request.url).searchParams.get('journey') ?? '';
  const result = await loadItinerary(id, env, true);
  return json({ details: result });
}

export async function staffItinerary(request: Request, env: StaffEnv) {
  await requireOperator(request, env, env.STAFF_ADMIN_TOKEN, 'staff', 15);
  const id = new URL(request.url).searchParams.get('journey') ?? '';
  if (request.method === 'GET') return json({ details: await loadItinerary(id, env, false) });
  if (!findJourney(id)) throw unavailable();
  const { planEn, planEs, rates, published, revision } = await readJson(request);
  if (!Array.isArray(rates) || rates.length > 8 || typeof published !== 'boolean'
      || typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 0) throw invalid();
  const parsedRates = rates.map(item => {
    if (!item || typeof item !== 'object' || !validMinor(item.amountUsd) || item.amountUsd > 100_000) throw invalid();
    return { labelEn: requiredText(item.labelEn, 100), labelEs: requiredText(item.labelEs, 100), amountUsd: item.amountUsd };
  });
  const en = optionalText(planEn, 4500) ?? '';
  const es = optionalText(planEs, 4500) ?? '';
  if (published && (!en || !es)) throw new ApiError(400, 'missing_translation', 'Enter both itinerary translations before publishing.');
  const db = requireDB(env);
  const update = revision === 0
    ? db.prepare(`INSERT INTO itinerary_details (journey_id, plan_en, plan_es, rates_json, published)
        VALUES (?, ?, ?, ?, ?) ON CONFLICT(journey_id) DO NOTHING`).bind(id, en, es, JSON.stringify(parsedRates), published ? 1 : 0)
    : db.prepare(`UPDATE itinerary_details SET plan_en = ?, plan_es = ?, rates_json = ?, published = ?, revision = revision + 1
        WHERE journey_id = ? AND revision = ?`).bind(en, es, JSON.stringify(parsedRates), published ? 1 : 0, id, revision);
  if (!(await update.run()).meta.changes) {
    throw new ApiError(409, 'stale_edit', 'This itinerary was updated elsewhere. Reload it before saving.');
  }
  return json({ saved: true, revision: revision + 1 });
}

async function hashToken(token: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function staffProposals(request: Request, env: StaffEnv) {
  await requireOperator(request, env, env.STAFF_ADMIN_TOKEN, 'staff', 15);
  const db = requireDB(env);
  if (request.method === 'GET') {
    const id = new URL(request.url).searchParams.get('lead');
    if (!isId(id)) throw invalid();
    const { results } = await db.prepare(
      'SELECT id, title, expires_at, revoked FROM safari_proposals WHERE inquiry_id = ? ORDER BY created_at DESC, id DESC LIMIT 50',
    ).bind(id).all<StaffProposal>();
    return json({ proposals: results });
  }

  const payload = await readJson(request);
  if (request.method === 'DELETE') {
    if (!isId(payload.id)) throw invalid();
    const [result] = await db.batch([
      db.prepare('UPDATE safari_proposals SET revoked = 1 WHERE id = ?').bind(payload.id),
      db.prepare('UPDATE booking_quotes SET voided = 1 WHERE reference = (SELECT reference FROM safari_proposals WHERE id = ?)').bind(payload.id),
    ]);
    if (!result.meta.changes) throw unavailable();
    return json({ revoked: true });
  }

  const { inquiryId, expiresInDays = 14, amountMinor, currency, mode } = payload;
  if (!isId(inquiryId) || typeof expiresInDays !== 'number' || !Number.isInteger(expiresInDays)
      || expiresInDays < 1 || expiresInDays > 60) throw invalid();
  const lead = await db.prepare('SELECT email FROM safari_inquiries WHERE id = ?').bind(inquiryId).first<{ email: string }>();
  if (!lead) throw unavailable();
  const title = requiredText(payload.title, 160);
  const itinerary = requiredText(payload.itinerary, 7000);
  const expiresAt = epoch() + expiresInDays * 86400;
  const id = crypto.randomUUID();
  const token = (id + crypto.randomUUID() + crypto.randomUUID()).replaceAll('-', '');
  const tokenHash = await hashToken(token);
  const wantsDeposit = amountMinor != null;
  let reference: string | null = null;
  const statements = [];
  if (wantsDeposit) {
    if (!validMinor(amountMinor) || !settlementCurrencies.some(value => value === currency)
        || (mode !== 'sandbox' && mode !== 'live')) throw invalid();
    reference = 'TAB-' + crypto.randomUUID().replaceAll('-', '').toUpperCase();
    statements.push(db.prepare(
      `INSERT INTO booking_quotes (reference, email, amount_minor, currency, mode, expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).bind(reference, lead.email, amountMinor, currency as string, mode, expiresAt));
  }
  statements.push(db.prepare(
    `INSERT INTO safari_proposals (id, inquiry_id, token_hash, title, itinerary, reference, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).bind(id, inquiryId, tokenHash, title, itinerary, reference, expiresAt));
  await db.batch(statements);
  return json({ id, path: '/proposal#' + token, expiresAt }, 201);
}

export async function sharedProposal(request: Request, env: StaffEnv) {
  requireSameOrigin(request);
  await limitRequest(request, env, 'proposal', 45);
  const { token } = await readJson(request);
  if (typeof token !== 'string' || !/^[a-f0-9]{96}$/.test(token)) throw unavailable();
  const now = epoch();
  const row = await requireDB(env).prepare(
    `SELECT p.title, p.itinerary, p.expires_at, q.reference, q.amount_minor, q.currency, q.mode
     FROM safari_proposals p LEFT JOIN booking_quotes q ON q.reference = p.reference AND q.voided = 0 AND q.expires_at > ?
     WHERE p.token_hash = ? AND p.revoked = 0 AND p.expires_at > ?`,
  ).bind(now, await hashToken(token), now).first<{
    title: string; itinerary: string; expires_at: number; reference: string | null;
    amount_minor: number; currency: SettlementCurrency; mode: string;
  }>();
  if (!row) throw unavailable();
  const payments = paymentReadiness(env);
  const proposal: SharedProposal = {
    title: row.title, itinerary: row.itinerary, expiresAt: row.expires_at,
    deposit: row.reference ? {
      reference: row.reference, amountMinor: row.amount_minor, currency: row.currency,
      canPay: payments.enabled && payments.mode === row.mode,
    } : null,
  };
  return json(proposal);
}
