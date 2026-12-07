import { isPagePath, pagePaths, readPage } from '../src/routes';
import { ApiError, json } from './http';
import { collectLead } from './leads';
import { paymentNotification, paymentStatus, startPayment } from './payments';
import { siteConfig, siteRates, siteReviews } from './presentation';
import type { PresentationEnv } from './presentation';
import { createQuote } from './quotes';
import type { QuoteEnv } from './quotes';
import type { MailEnv } from './inquiry-mail';
import { publicItinerary, sharedProposal, staffItinerary, staffLeads, staffProposals, updateLead } from './staff';
import type { StaffEnv } from './staff';
import { websiteDownload } from './website-download';

interface Env extends PresentationEnv, QuoteEnv, MailEnv, StaffEnv {
  ASSETS?: { fetch(request: Request): Promise<Response> };
}

function requireMethod(request: Request, ...methods: string[]): void {
  if (!methods.includes(request.method)) {
    throw new ApiError(405, 'method_not_allowed', 'This HTTP method is not available for this resource.');
  }
}

function crawlerResponse(request: Request, pathname: string): Response | undefined {
  if (pathname !== '/robots.txt' && pathname !== '/sitemap.xml') return;
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const { origin } = new URL(request.url);
  if (pathname === '/robots.txt') {
    const robots = 'User-agent: *\nDisallow: /api/\nDisallow: /staff\nDisallow: /proposal\nSitemap: ' + origin + '/sitemap.xml\n';
    return new Response(request.method === 'HEAD' ? null : robots, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pagePaths.map(path => '  <url><loc>' + origin + path + '</loc></url>').join('\n') + '\n</urlset>\n';
  return new Response(request.method === 'HEAD' ? null : sitemap, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}

async function siteAsset(request: Request, pathname: string, assets: NonNullable<Env['ASSETS']>): Promise<Response> {
  const readsPage = request.method === 'GET' || request.method === 'HEAD';
  const acceptsHtml = /text\/html|application\/xhtml\+xml|\*\/\*/i.test(request.headers.get('Accept') ?? '*/*');
  if (pathname === '/' || !readsPage || !acceptsHtml || !isPagePath(pathname)) return assets.fetch(request);
  const page = readPage(pathname);
  const path = page.kind === 'itinerary' ? '/safaris/' + page.journey.id : pathname.replace(/\/$/, '');
  const response = await assets.fetch(new Request(new URL(path, request.url), request));
  if (response.status !== 404) return response;

  // During development the browser shell handles routes before prerendered pages exist.
  return assets.fetch(new Request(new URL('/', request.url), request));
}

export default {
  async fetch(request: Request, env: Env, context?: { waitUntil(task: Promise<unknown>): void }): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/')) {
      if (env.ASSETS && ['/tanzania-nodejs.zip', '/client-completion-form.docx', '/client-email.txt', '/website-status.txt', '/client-handover.zip'].includes(pathname)) {
        const download = await websiteDownload(request, env.ASSETS);
        if (download) return download;
      }
      const crawler = crawlerResponse(request, pathname);
      if (crawler) return crawler;
      return env.ASSETS
        ? siteAsset(request, pathname, env.ASSETS)
        : new Response('Unavailable', { status: 503 });
    }

    try {
      switch (pathname) {
        case '/api/config':
          requireMethod(request, 'GET');
          return siteConfig(request, env);
        case '/api/rates':
          requireMethod(request, 'GET');
          return await siteRates();
        case '/api/reviews':
          requireMethod(request, 'GET');
          return await siteReviews(request, env);
        case '/api/leads':
          requireMethod(request, 'POST');
          return await collectLead(request, env, context);
        case '/api/itinerary':
          requireMethod(request, 'GET');
          return await publicItinerary(request, env);
        case '/api/staff/leads':
          requireMethod(request, 'GET', 'POST');
          return await (request.method === 'GET' ? staffLeads(request, env) : updateLead(request, env));
        case '/api/staff/itinerary':
          requireMethod(request, 'GET', 'POST');
          return await staffItinerary(request, env);
        case '/api/staff/proposals':
          requireMethod(request, 'GET', 'POST', 'DELETE');
          return await staffProposals(request, env);
        case '/api/proposals/view':
          requireMethod(request, 'POST');
          return await sharedProposal(request, env);
        case '/api/booking/quotes':
          requireMethod(request, 'POST');
          return await createQuote(request, env);
        case '/api/payments/start':
          requireMethod(request, 'POST');
          return await startPayment(request, env);
        case '/api/payments/status':
          requireMethod(request, 'GET');
          return await paymentStatus(request, env);
        case '/api/payments/callback':
          requireMethod(request, 'GET');
          return await paymentNotification(request, env, true);
        case '/api/payments/ipn':
          requireMethod(request, 'GET', 'POST');
          return await paymentNotification(request, env, false);
        default:
          return json({ code: 'not_found', error: 'This resource was not found.' }, 404);
      }
    } catch (error) {
      if (error instanceof ApiError) return json({ code: error.code, error: error.message }, error.status);
      console.error('API request failed', pathname, error instanceof Error ? error.name : 'Unknown');
      return json({ code: 'server_error', error: 'The service is temporarily unavailable. Please try again later.' }, 500);
    }
  },
};
