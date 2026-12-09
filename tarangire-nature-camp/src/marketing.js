const attributionKeys = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'gbraid',
  'wbraid',
];

export function readCampaignAttribution() {
  const params = new URLSearchParams(window.location.search);
  return Object.fromEntries(
    attributionKeys
      .map((key) => [key, params.get(key)])
      .filter(([, value]) => value),
  );
}

export function pushMarketingEvent(event, details = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...details });
}

export function trackContactLink(event) {
  const link = event.target.closest('a[href]');
  if (!link) return;

  const href = link.getAttribute('href') ?? '';
  const channel = href.startsWith('tel:')
    ? 'phone'
    : href.startsWith('mailto:')
      ? 'email'
      : href.startsWith('https://wa.me/')
        ? 'whatsapp'
        : null;

  if (channel) pushMarketingEvent('contact_click', { channel });
}
