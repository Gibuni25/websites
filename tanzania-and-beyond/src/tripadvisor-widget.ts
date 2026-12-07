export type TripadvisorWidget = { mode: 'script' | 'iframe'; url: string; containerId?: string; widgetType?: string };

// Accept only provider-issued HTTPS embeds for the verified Carnivores listing.
// No arbitrary HTML or scripts are accepted from visitors or enquiry forms.
export function approvedTripadvisorWidget(scriptUrl?: string, iframeUrl?: string): TripadvisorWidget | null {
  const raw = scriptUrl || iframeUrl;
  if (!raw) return null;
  let url: URL;
  try { url = new URL(raw); } catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password || url.hash || url.searchParams.get('locationId') !== '12620962') return null;
  if (scriptUrl) {
    if (!['www.jscache.com', 'www.tripadvisor.com'].includes(url.hostname)) return null;
    const type = url.searchParams.get('wtype') || (/^\/WidgetEmbed-([a-zA-Z]+)$/.exec(url.pathname)?.[1]);
    const uniq = url.searchParams.get('uniq');
    if (!type || !['selfserveprop', 'rated', 'cdsratingsonlynarrow', 'cdsratingsonlywide', 'cdsscrollingravewide'].includes(type) || !uniq || !/^\d{1,9}$/.test(uniq)) return null;
    if (url.hostname === 'www.jscache.com' ? url.pathname !== '/wejs' : url.pathname !== '/WidgetEmbed-' + type) return null;
    return { mode: 'script', url: url.href, widgetType: type, containerId: 'TA_' + type + uniq };
  }
  if (url.hostname !== 'www.tripadvisor.com' || !['/WidgetEmbed-cdsLicensedRating', '/WidgetEmbed-cdspropertydetail'].includes(url.pathname)) return null;
  return { mode: 'iframe', url: url.href };
}
