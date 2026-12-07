import { ApiError } from './http';
import type { Database, StorageEnv } from './types';

export function requireDB(env: StorageEnv): Database {
  if (!env.DB) {
    throw new ApiError(503, 'storage_unavailable', 'The form is temporarily unavailable. Please try again later.');
  }
  return env.DB;
}

export async function limitRequest(request: Request, env: StorageEnv, scope: string, maximum: number): Promise<void> {
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip || !env.RATE_LIMIT_SECRET) return;

  const db = requireDB(env);
  const window = Math.floor(Date.now() / 900_000);
  const input = new TextEncoder().encode(`${scope}:${window}:${ip}`);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.RATE_LIMIT_SECRET), {
    name: 'HMAC',
    hash: 'SHA-256',
  }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, input);
  const bucket = Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const hit = await db.prepare(
    `INSERT INTO rate_limits (bucket, window, hits) VALUES (?, ?, 1)
     ON CONFLICT(bucket) DO UPDATE SET hits = hits + 1 WHERE hits < ? RETURNING hits`,
  ).bind(bucket, window, maximum).first<{ hits: number }>();

  if (Math.random() < 0.025) {
    await db.prepare('DELETE FROM rate_limits WHERE window < ?').bind(window - 1).run();
  }
  if (!hit) {
    throw new ApiError(429, 'rate_limit', 'Too many requests. Please try again in a few minutes.');
  }
}
