export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export function json(value: unknown, status = 200, headers?: HeadersInit): Response {
  const responseHeaders = new Headers(headers);
  if (!responseHeaders.has('Cache-Control')) responseHeaders.set('Cache-Control', 'no-store');
  responseHeaders.set('X-Content-Type-Options', 'nosniff');
  responseHeaders.set('Referrer-Policy', 'no-referrer');
  return Response.json(value, { status, headers: responseHeaders });
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') ?? '')) {
    throw new ApiError(415, 'invalid_content_type', 'Send this request as JSON.');
  }
  if (Number(request.headers.get('Content-Length')) > 12_000 || !request.body) {
    throw new ApiError(400, 'invalid_request', 'The request body is missing or too large.');
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let raw = '';
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    size += part.value.byteLength;
    if (size > 12_000) {
      await reader.cancel().catch(() => {});
      throw new ApiError(413, 'invalid_request', 'The request is too large.');
    }
    raw += decoder.decode(part.value, { stream: true });
  }

  try {
    const body: unknown = JSON.parse(raw + decoder.decode());
    if (body && typeof body === 'object' && !Array.isArray(body)) {
      return body as Record<string, unknown>;
    }
  } catch {
    // The error below also covers valid JSON with the wrong shape.
  }
  throw new ApiError(400, 'invalid_request', 'Check the form fields and try again.');
}

export function requireSameOrigin(request: Request): void {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) {
    throw new ApiError(403, 'invalid_origin', 'This form must be submitted from this website.');
  }
}

export function optionalText(value: unknown, length: number): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string' || value.trim().length > length) {
    throw new ApiError(400, 'invalid_field', 'One or more form fields are invalid.');
  }
  return value.trim() || null;
}

export function normalizeEmail(value: unknown): string {
  const email = optionalText(value, 254)?.toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, 'invalid_email', 'Enter a valid email address.');
  }
  return email;
}

export function httpsUrl(value: unknown): URL | null {
  if (typeof value !== 'string' || !value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}
