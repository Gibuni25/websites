import { ApiError, httpsUrl, json, normalizeEmail, optionalText, readJson, requireSameOrigin } from './http';
import { limitRequest, requireDB } from './storage';
import type { Database, StorageEnv } from './types';

type Mode = 'sandbox' | 'live';
type PaymentStatus = 'starting' | 'pending' | 'paid' | 'failed' | 'reversed' | 'needs_review';

export interface PaymentEnv extends StorageEnv {
  PESAPAL_MODE?: Mode;
  PESAPAL_CONSUMER_KEY?: string;
  PESAPAL_CONSUMER_SECRET?: string;
  PESAPAL_IPN_ID?: string;
  ENABLE_LIVE_PAYMENTS?: string;
  PUBLIC_SITE_URL?: string;
}

interface Provider {
  mode: Mode;
  api: string;
  ipn: string;
  key: string;
  secret: string;
  site: URL;
}

interface Quote {
  reference: string;
  email: string;
  amount_minor: number;
  currency: string;
  mode: Mode;
  expires_at: number;
  voided: number;
}

interface Payment {
  id: string;
  quote_reference: string;
  amount_minor: number;
  currency: string;
  mode: Mode;
  status: PaymentStatus;
  provider_tracking_id: string | null;
  provider_checked_at: number;
  checkout_url: string | null;
}

const merchantId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function providerFor(env: PaymentEnv): Provider | null {
  const site = httpsUrl(env.PUBLIC_SITE_URL);
  if (!site || !env.PESAPAL_IPN_ID || !env.PESAPAL_CONSUMER_KEY || !env.PESAPAL_CONSUMER_SECRET) {
    return null;
  }
  const mode = env.PESAPAL_MODE === 'live' ? 'live' : 'sandbox';
  if (mode === 'live' && env.ENABLE_LIVE_PAYMENTS !== 'true') return null;

  return {
    mode,
    api: mode === 'live' ? 'https://pay.pesapal.com/v3/api' : 'https://cybqa.pesapal.com/pesapalv3/api',
    ipn: env.PESAPAL_IPN_ID,
    key: env.PESAPAL_CONSUMER_KEY,
    secret: env.PESAPAL_CONSUMER_SECRET,
    site,
  };
}

export function paymentReadiness(env: PaymentEnv) {
  const provider = providerFor(env);
  return {
    enabled: !!(env.DB && provider),
    mode: env.DB && provider ? provider.mode : 'demo' as const,
  };
}

function providerError(): ApiError {
  return new ApiError(502, 'provider_unavailable', 'The payment provider could not respond. Please try again later.');
}

async function providerRequest(
  provider: Provider,
  path: string,
  token?: string,
  payload?: object,
): Promise<Record<string, unknown>> {
  try {
    const headers = new Headers({ Accept: 'application/json', 'Content-Type': 'application/json' });
    if (token) headers.set('Authorization', `Bearer ${token}`);
    const response = await fetch(provider.api + path, {
      method: payload ? 'POST' : 'GET',
      headers,
      body: payload ? JSON.stringify(payload) : undefined,
      redirect: 'error',
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw providerError();
    const result: unknown = await response.json();
    if (!result || typeof result !== 'object' || Array.isArray(result)) throw providerError();
    const record = result as Record<string, unknown>;
    if ('status' in record && Number(record.status) !== 200) throw providerError();
    return record;
  } catch {
    throw providerError();
  }
}

async function providerToken(provider: Provider): Promise<string> {
  const result = await providerRequest(provider, '/Auth/RequestToken', undefined, {
    consumer_key: provider.key,
    consumer_secret: provider.secret,
  });
  if (typeof result.token !== 'string' || !result.token) throw providerError();
  return result.token;
}

function readPayment(db: Database, id: string) {
  return db.prepare('SELECT * FROM payments WHERE id = ?').bind(id).first<Payment>();
}

function checkoutResponse(payment: Payment): Response {
  if (payment.status === 'pending' && payment.checkout_url) {
    return json({ id: payment.id, checkoutUrl: payment.checkout_url, status: 'pending' });
  }
  if (payment.status === 'paid') {
    return json({ id: payment.id, checkoutUrl: null, status: 'paid' });
  }
  if (payment.status === 'starting') {
    throw new ApiError(409, 'payment_starting', 'Your payment is being prepared. Please try again in a moment.');
  }
  throw new ApiError(409, 'payment_needs_review', 'Please contact the booking team to check this reference.');
}

export async function startPayment(request: Request, env: PaymentEnv): Promise<Response> {
  requireSameOrigin(request);
  const provider = providerFor(env);
  if (!provider) {
    throw new ApiError(503, 'payments_unavailable', 'Online payments are not available yet.');
  }

  const db = requireDB(env);
  await limitRequest(request, env, 'payment_start', 10);
  const payload = await readJson(request);
  const email = normalizeEmail(payload.email);
  const reference = optionalText(payload.bookingReference, 50)?.toUpperCase();
  if (!reference || !/^[A-Z0-9_-]{8,50}$/.test(reference)) {
    throw new ApiError(400, 'invalid_booking_reference', 'Enter your confirmed booking reference.');
  }

  const quote = await db.prepare(
    'SELECT * FROM booking_quotes WHERE reference = ? AND email = ? AND mode = ? AND voided = 0 AND expires_at > ?',
  ).bind(reference, email, provider.mode, Math.floor(Date.now() / 1000)).first<Quote>();
  if (!quote) {
    throw new ApiError(404, 'booking_not_found', 'We could not match that reference to an active booking and email.');
  }

  const lookupPayment = () => db.prepare('SELECT * FROM payments WHERE quote_reference = ?').bind(quote.reference).first<Payment>();
  const existing = await lookupPayment();
  if (existing) return checkoutResponse(existing);

  const token = await providerToken(provider);
  const id = crypto.randomUUID();
  const inserted = await db.prepare(
    `INSERT INTO payments (id, quote_reference, amount_minor, currency, mode, status)
     SELECT ?, reference, amount_minor, currency, mode, 'starting' FROM booking_quotes
     WHERE reference = ? AND email = ? AND mode = ? AND voided = 0 AND expires_at > ?
     ON CONFLICT(quote_reference) DO NOTHING RETURNING id`,
  ).bind(id, quote.reference, email, provider.mode, Math.floor(Date.now() / 1000)).first<{ id: string }>();
  if (!inserted) {
    const concurrent = await lookupPayment();
    if (concurrent) return checkoutResponse(concurrent);
    throw new ApiError(404, 'booking_not_found', 'We could not match that reference to an active booking and email.');
  }

  const saved = await readPayment(db, id);
  if (!saved) throw providerError();

  try {
    const result = await providerRequest(provider, '/Transactions/SubmitOrderRequest', token, {
      id,
      currency: saved.currency,
      amount: saved.amount_minor / 100,
      description: 'Tanzania & Beyond safari deposit',
      callback_url: new URL('/api/payments/callback', provider.site).href,
      cancellation_url: new URL(`/?payment=${id}#booking`, provider.site).href,
      notification_id: provider.ipn,
      billing_address: { email_address: email },
    });

    const checkout = httpsUrl(result.redirect_url);
    const trackingId = result.order_tracking_id;
    if (
      result.merchant_reference !== id || typeof trackingId !== 'string' || !merchantId.test(trackingId)
      || !checkout || (checkout.hostname !== 'pesapal.com' && !checkout.hostname.endsWith('.pesapal.com'))
    ) {
      throw providerError();
    }

    const payment = await db.prepare(
      `UPDATE payments SET checkout_url = ?, provider_tracking_id = ?,
       status = CASE WHEN status = 'starting' THEN 'pending' ELSE status END, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND (provider_tracking_id IS NULL OR provider_tracking_id = ?) RETURNING *`,
    ).bind(checkout.href, trackingId, id, trackingId).first<Payment>();
    if (!payment) throw providerError();
    return checkoutResponse(payment);
  } catch (error) {
    // An ambiguous provider response cannot start a second order for this quote.
    await db.prepare(
      "UPDATE payments SET status = 'needs_review', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'starting'",
    ).bind(id).run();
    throw error;
  }
}

function readProviderAmount(value: unknown): number {
  if (typeof value !== 'string' && typeof value !== 'number') return NaN;
  if (!/^\d+(\.\d{1,2})?$/.test(String(value))) return NaN;
  return Math.round(Number(value) * 100);
}

async function verifyPayment(db: Database, provider: Provider, payment: Payment, trackingId: string): Promise<void> {
  if (payment.mode !== provider.mode || (payment.provider_tracking_id && payment.provider_tracking_id !== trackingId)) {
    throw new ApiError(400, 'payment_reference_mismatch', 'The transaction references do not match.');
  }

  const token = await providerToken(provider);
  const details = await providerRequest(provider, `/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(trackingId)}`, token);
  if (details.merchant_reference !== payment.id) {
    throw new ApiError(400, 'payment_reference_mismatch', 'The transaction references do not match.');
  }

  const code = Number(details.status_code);
  let status: PaymentStatus;
  switch (code) {
    case 1:
    case 3:
      if (String(details.currency).toUpperCase() !== payment.currency || readProviderAmount(details.amount) !== payment.amount_minor) {
        throw new ApiError(409, 'payment_amount_mismatch', 'The verified payment does not match the booking quote.');
      }
      status = code === 1 ? 'paid' : 'reversed';
      break;
    case 2:
      status = 'failed';
      break;
    case 0:
      status = 'pending';
      break;
    default:
      throw providerError();
  }

  const confirmation = typeof details.confirmation_code === 'string'
    ? details.confirmation_code.slice(0, 100) : null;
  await db.prepare(
    `UPDATE payments SET provider_tracking_id = ?, provider_checked_at = ?, updated_at = CURRENT_TIMESTAMP,
     status = CASE
       WHEN status = 'reversed' AND ? <> 'reversed' THEN status
       WHEN status = 'paid' AND ? NOT IN ('paid', 'reversed') THEN status
       WHEN status = 'failed' AND ? = 'pending' THEN status
       ELSE ? END,
     provider_confirmation_code = CASE
       WHEN ? IN ('paid', 'reversed') THEN COALESCE(?, provider_confirmation_code)
       ELSE provider_confirmation_code END
     WHERE id = ? AND (provider_tracking_id IS NULL OR provider_tracking_id = ?)`,
  ).bind(trackingId, Date.now(), status, status, status, status, status, confirmation, payment.id, trackingId).run();
}

function summarize(payment: Payment) {
  return {
    id: payment.id,
    status: payment.status === 'starting' ? 'pending' : payment.status,
    amount: payment.amount_minor / 100,
    currency: payment.currency,
    mode: payment.mode,
  };
}

export async function paymentStatus(request: Request, env: PaymentEnv): Promise<Response> {
  const id = new URL(request.url).searchParams.get('id');
  if (!id || !merchantId.test(id)) {
    throw new ApiError(404, 'payment_not_found', 'We could not find that payment.');
  }
  const db = requireDB(env);
  const payment = await readPayment(db, id);
  if (!payment) throw new ApiError(404, 'payment_not_found', 'We could not find that payment.');
  const provider = providerFor(env);
  if (payment.status === 'pending' && payment.provider_tracking_id && provider?.mode === payment.mode) {
    const now = Date.now();
    const claimed = await db.prepare(
      "UPDATE payments SET provider_checked_at = ? WHERE id = ? AND status = 'pending' AND provider_checked_at < ? RETURNING id",
    ).bind(now, id, now - 30_000).first<{ id: string }>();
    if (claimed) {
      try {
        await verifyPayment(db, provider, payment, payment.provider_tracking_id);
        return json(summarize(await readPayment(db, id) ?? payment));
      } catch {
        // A temporary provider failure preserves the verified or pending database status.
      }
    }
  }
  return json(summarize(payment));
}

function notificationValues(payload: Record<string, unknown>) {
  return {
    id: typeof payload.OrderMerchantReference === 'string' && merchantId.test(payload.OrderMerchantReference)
      ? payload.OrderMerchantReference : null,
    trackingId: typeof payload.OrderTrackingId === 'string' && merchantId.test(payload.OrderTrackingId)
      ? payload.OrderTrackingId : null,
  };
}

export async function paymentNotification(request: Request, env: PaymentEnv, callback: boolean): Promise<Response> {
  const url = new URL(request.url);
  const params = request.method === 'GET' ? Object.fromEntries(url.searchParams) : await readJson(request);
  const { id, trackingId } = notificationValues(params);
  if (!id || !trackingId) {
    throw new ApiError(400, 'invalid_payment_notification', 'A payment reference is missing.');
  }

  const provider = providerFor(env);
  const db = requireDB(env);
  const payment = await readPayment(db, id);
  if (!provider || !payment) {
    throw new ApiError(404, 'payment_not_found', 'We could not find that payment.');
  }

  const respond = (status: number) => json({
    orderNotificationType: 'IPNCHANGE',
    orderTrackingId: trackingId,
    orderMerchantReference: id,
    status,
  }, status);

  if (callback) {
    try {
      await verifyPayment(db, provider, payment, trackingId);
    } catch {
      // The return page may still render the last known status while the IPN is retried.
    }
    return new Response(null, {
      status: 303,
      headers: { Location: `/?payment=${id}#booking`, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
    });
  }

  try {
    await verifyPayment(db, provider, payment, trackingId);
    return respond(200);
  } catch {
    return respond(500);
  }
}
