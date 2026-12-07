import { ApiError, requireSameOrigin } from './http';
import { limitRequest } from './storage';
import type { StorageEnv } from './types';

export async function requireOperator(
  request: Request, env: StorageEnv, secret: string | undefined, scope: string, limit: number,
) {
  requireSameOrigin(request);
  if (!secret || secret.length < 32 || secret.length > 256) {
    throw new ApiError(404, 'not_found', 'This resource is unavailable.');
  }
  const token = request.headers.get('Authorization')?.match(/^Bearer (\S{32,256})$/)?.[1];
  if (token) {
    const encoder = new TextEncoder();
    const options = { name: 'HMAC', hash: 'SHA-256' };
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), options, false, ['verify']);
    const candidate = await crypto.subtle.importKey('raw', encoder.encode(token), options, false, ['sign']);
    const message = encoder.encode('tanzania-and-beyond:' + scope);
    const signature = await crypto.subtle.sign('HMAC', candidate, message);
    if (await crypto.subtle.verify('HMAC', key, signature, message)) return;
  }
  await limitRequest(request, env, scope, limit);
  throw new ApiError(401, 'unauthorized', 'Staff authorization is required.');
}
