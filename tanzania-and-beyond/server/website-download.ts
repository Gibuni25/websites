// Keep one downloadable ZIP even when the host limits individual static file sizes.
export async function websiteDownload(request: Request, assets: { fetch(request: Request): Promise<Response> }): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  const files: Record<string, { asset: string; filename: string; type: string }> = {
    '/client-completion-form.docx': { asset: '/downloads/client-completion-form.docx', filename: 'Tanzania-and-Beyond-Client-Completion-Form.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
    '/client-email.txt': { asset: '/downloads/client-email.txt', filename: 'Tanzania-and-Beyond-Client-Email.txt', type: 'text/plain; charset=utf-8' },
    '/website-status.txt': { asset: '/downloads/website-status.txt', filename: 'Tanzania-and-Beyond-Status-and-Features.txt', type: 'text/plain; charset=utf-8' },
    '/client-handover.zip': { asset: '/downloads/client-handover.zip', filename: 'Tanzania-and-Beyond-Client-Handover.zip', type: 'application/zip' },
  };
  if (path !== '/tanzania-nodejs.zip' && !files[path]) return null;
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 });
  const file = files[path];
  if (file) {
    const response = await assets.fetch(new Request(new URL(file.asset, request.url), { method: request.method }));
    if (!response.ok) return null;
    const headers = new Headers(response.headers);
    headers.set('Content-Type', file.type);
    headers.set('Content-Disposition', 'attachment; filename="' + file.filename + '"');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Cache-Control', 'no-store');
    return new Response(request.method === 'HEAD' ? null : response.body, { headers });
  }
  const manifestResponse = await assets.fetch(new Request(new URL('/downloads/package.json', request.url)));
  if (!manifestResponse.ok) return null;
  const manifest = await manifestResponse.json() as { parts: string[] };
  if (!Array.isArray(manifest.parts) || manifest.parts.length > 8 || !manifest.parts.every(part => /^\/downloads\/nodejs-\d{2}\.bin$/.test(part))) return null;
  const parts = await Promise.all(manifest.parts.map(part => assets.fetch(new Request(new URL(part, request.url), { method: request.method }))));
  if (parts.some(part => !part.ok)) return null;
  const headers: Record<string, string> = { 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="Tanzania-and-Beyond-NodeJS.zip"', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  const lengths = parts.map(part => Number(part.headers.get('Content-Length')));
  if (lengths.every(length => length > 0)) headers['Content-Length'] = String(lengths.reduce((sum, length) => sum + length, 0));
  if (request.method === 'HEAD') return new Response(null, { headers });
  let index = 0;
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        while (index < parts.length) {
          reader ??= parts[index].body!.getReader();
          const next = await reader.read();
          if (!next.done) { controller.enqueue(next.value); return; }
          reader.releaseLock(); reader = undefined; index++;
        }
        controller.close();
      } catch (error) { controller.error(error); }
    },
    async cancel() { await reader?.cancel(); await Promise.allSettled(parts.slice(index + 1).map(part => part.body?.cancel())); },
  });
  return new Response(stream, { headers });
}
