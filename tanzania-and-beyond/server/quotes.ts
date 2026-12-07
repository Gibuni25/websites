import { settlementCurrencies } from '../src/operations';
import { requireOperator } from './authorization';
import { ApiError, json, normalizeEmail, readJson } from './http';
import { requireDB } from './storage';
import type { StorageEnv } from './types';

export interface QuoteEnv extends StorageEnv {
  BOOKING_ADMIN_TOKEN?: string;
}

export async function createQuote(request: Request, env: QuoteEnv): Promise<Response> {
  await requireOperator(request, env, env.BOOKING_ADMIN_TOKEN, 'quote', 15);
  const payload = await readJson(request);
  const email = normalizeEmail(payload.email);
  const mode = payload.mode;
  const currency = payload.currency;
  const amountMinor = payload.amountMinor;
  const expiresInDays = payload.expiresInDays ?? 7;
  if (
    (mode !== 'sandbox' && mode !== 'live')
    || typeof currency !== 'string' || !settlementCurrencies.some(value => value === currency)
    || typeof amountMinor !== 'number' || !Number.isSafeInteger(amountMinor) || amountMinor < 1 || amountMinor > 1_000_000_000
    || typeof expiresInDays !== 'number' || !Number.isInteger(expiresInDays) || expiresInDays < 1 || expiresInDays > 60
  ) {
    throw new ApiError(400, 'invalid_quote', 'Enter a valid amount, currency, mode, and expiry from 1 to 60 days.');
  }

  const reference = 'TAB-' + crypto.randomUUID().replaceAll('-', '').toUpperCase();
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInDays * 86_400;
  const db = requireDB(env);
  await db.prepare(
    'INSERT INTO booking_quotes (reference, email, amount_minor, currency, mode, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).bind(reference, email, amountMinor, currency, mode, expiresAt).run();

  return json({ reference, amountMinor, currency, mode, expiresAt: new Date(expiresAt * 1000).toISOString() }, 201);
}
