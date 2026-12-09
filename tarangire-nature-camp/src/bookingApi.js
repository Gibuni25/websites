import { pushMarketingEvent, readCampaignAttribution } from './marketing.js';

const endpoint = import.meta.env.VITE_BOOKING_API_URL?.trim();

export const bookingApiConfigured = Boolean(endpoint);

export async function sendBookingRequest(action, details) {
  if (!endpoint) return { configured: false };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      action,
      site: window.location.hostname,
      details,
      attribution: readCampaignAttribution(),
    }),
  });

  let result = {};
  try { result = await response.json(); } catch { /* The API may return no content. */ }
  if (!response.ok) throw new Error(result.message || 'We could not send your request. Please try again.');
  if (action === 'create_enquiry') {
    pushMarketingEvent('generate_lead', {
      camp: window.location.hostname,
      form_name: 'enquiry',
    });
  }

  return { configured: true, ...result };
}
