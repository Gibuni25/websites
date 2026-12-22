import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './database.mjs';
import application from './application.mjs';

const root = fileURLToPath(new URL('./', import.meta.url));
const publicRoot = resolve(root, 'public');
const origin = new URL(process.env.PUBLIC_SITE_URL || 'http://localhost:3000').origin;
if (process.env.NODE_ENV === 'production' && !process.env.PUBLIC_SITE_URL) throw new Error('Set PUBLIC_SITE_URL before starting production.');
if (!process.env.RATE_LIMIT_SECRET || process.env.RATE_LIMIT_SECRET.length < 32) throw new Error('Set RATE_LIMIT_SECRET to at least 32 random characters.');
const database = openDatabase(resolve(root, process.env.DATABASE_PATH || 'data/safari.sqlite'), new URL('./drizzle/', import.meta.url));
const pending = new Set();
const types = { '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.zip': 'application/zip', '.pdf': 'application/pdf' };

async function asset(request) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 });
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url).pathname); } catch { return new Response(null, { status: 400 }); }
  if (pathname.split('/').some(part => part.startsWith('.')) || pathname.includes('\\')) return new Response(null, { status: 404 });
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const candidate = resolve(publicRoot, relative);
  if (!candidate.startsWith(publicRoot + sep)) return new Response(null, { status: 404 });
  let filename = candidate;
  try { if (!(await stat(filename)).isFile()) throw new Error(); }
  catch { filename = candidate + '.html'; try { if (!(await stat(filename)).isFile()) throw new Error(); } catch { return new Response('Not found', { status: 404 }); } }
  const extension = filename.slice(filename.lastIndexOf('.'));
  const headers = { 'Content-Type': types[extension] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes' };
  if (/\/(staff|proposal)(\.html)?$/.test(filename)) headers['X-Robots-Tag'] = 'noindex, nofollow';
  const info = await stat(filename);
  const size = info.size;
  const etag = `W/"${size.toString(16)}-${Math.trunc(info.mtimeMs).toString(16)}"`;
  headers.ETag = etag;
  headers['Last-Modified'] = info.mtime.toUTCString();
  headers['Cache-Control'] = /\/assets\/[^/]+-[A-Za-z0-9_-]+\.(?:js|css)$/.test(filename)
    ? 'public, max-age=31536000, immutable'
    : ['.webp', '.png', '.mp4', '.woff2'].includes(extension) ? 'public, max-age=3600' : 'no-cache';
  if (request.headers.get('if-none-match')?.split(',').map(value => value.trim()).some(value => value === etag || value === '*')) return new Response(null, { status: 304, headers });
  const range = request.headers.get('range');
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    const invalidRange = () => new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${size}` } });
    if (!match || (!match[1] && !match[2]) || size === 0) return invalidRange();
    const first = match[1] ? Number(match[1]) : null;
    const last = match[2] ? Number(match[2]) : null;
    if ([first, last].some(value => value !== null && !Number.isSafeInteger(value))) return invalidRange();
    if (first === null && last === 0) return invalidRange();
    const start = first === null ? Math.max(0, size - last) : first;
    const end = first === null || last === null ? size - 1 : Math.min(last, size - 1);
    if (start >= size || end < start) return invalidRange();
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    headers['Content-Length'] = String(end - start + 1);
    return new Response(request.method === 'HEAD' ? null : Readable.toWeb(createReadStream(filename, { start, end })), { status: 206, headers });
  }
  headers['Content-Length'] = String(size);
  return new Response(request.method === 'HEAD' ? null : Readable.toWeb(createReadStream(filename)), { headers });
}

const env = { ...process.env, DB: database, ASSETS: { fetch: asset } };
const server = createServer(async (incoming, outgoing) => {
  try {
    const headers = new Headers();
    for (const [key, value] of Object.entries(incoming.headers)) if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
    // Ignore visitor-supplied Cloudflare headers. Use the connection address for throttling.
    headers.set('CF-Connecting-IP', incoming.socket.remoteAddress || 'unknown');
    // Only trust country metadata when the host strips incoming spoofed headers
    // and supplies CF-IPCountry through its trusted reverse proxy.
    if (process.env.TRUST_GEOLOCATION_HEADER !== 'true') headers.delete('CF-IPCountry');
    const chunks = []; let size = 0;
    for await (const chunk of incoming) {
      size += chunk.length;
      if (size > 12000) { outgoing.writeHead(413); outgoing.end('Request too large'); return; }
      chunks.push(chunk);
    }
    const method = incoming.method || 'GET';
    const request = new Request(new URL(incoming.url || '/', origin), { method, headers, ...(!['GET', 'HEAD'].includes(method) && size ? { body: Buffer.concat(chunks) } : {}) });
    const response = await application.fetch(request, env, { waitUntil(task) { pending.add(task); task.catch(() => console.error('Background operation failed')).finally(() => pending.delete(task)); } });
    const responseHeaders = Object.fromEntries(response.headers);
    responseHeaders['x-content-type-options'] = 'nosniff';
    responseHeaders['referrer-policy'] = 'strict-origin-when-cross-origin';
    responseHeaders['x-frame-options'] = 'SAMEORIGIN';
    responseHeaders['permissions-policy'] = 'camera=(), microphone=(), geolocation=()';
    responseHeaders['content-security-policy'] = "base-uri 'self'; object-src 'none'; frame-ancestors 'self'";
    if (origin.startsWith('https://')) responseHeaders['strict-transport-security'] = 'max-age=31536000';
    const acceptsGzip = (incoming.headers['accept-encoding'] || '').split(',').some(value => /^\s*gzip\s*(?:;|$)/i.test(value) && !/;\s*q=0(?:\.0*)?\s*$/i.test(value));
    const compressible = !new URL(request.url).pathname.startsWith('/api/') && /^(?:text\/|application\/(?:javascript|json|xml))/.test(responseHeaders['content-type'] || '');
    if (compressible) responseHeaders['vary'] = responseHeaders.vary ? responseHeaders.vary + ', Accept-Encoding' : 'Accept-Encoding';
    const compress = acceptsGzip && response.status === 200 && !incoming.headers.range && compressible;
    if (compress) {
      responseHeaders['content-encoding'] = 'gzip';
      delete responseHeaders['content-length'];
    }
    outgoing.writeHead(response.status, responseHeaders);
    if (method === 'HEAD' || !response.body) outgoing.end();
    else if (compress) await pipeline(Readable.fromWeb(response.body), createGzip(), outgoing);
    else await pipeline(Readable.fromWeb(response.body), outgoing);
  } catch (error) { console.error('Request failed:', error.name); if (!outgoing.headersSent) outgoing.writeHead(500); outgoing.end('Service temporarily unavailable'); }
});
server.requestTimeout = 30000;
server.listen(process.env.PORT || 3000, process.env.HOST || '127.0.0.1');
async function stop() { server.close(async () => { await Promise.allSettled([...pending]); database.close(); process.exit(0); }); }
process.on('SIGTERM', stop); process.on('SIGINT', stop);
