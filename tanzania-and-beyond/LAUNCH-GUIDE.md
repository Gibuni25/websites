# Tanzania & Beyond launch and operations

## Eleven built-in languages — no translation subscription

English, Spanish, French, German, Italian, Portuguese, Dutch, Arabic, Simplified Chinese, Japanese and Swahili are bundled with the website. No Weglot key, translation API, account or subscription is required. Language files are local static assets under `public/locales`; include that folder in every deployment. The public English page content is translated in the browser using those files; it is not sent to a translation service.

Selection order is: saved manual choice, the supported language suggested by the visitor's country, the browser's preferred languages, then English. The header selector remembers the visitor's choice. Multilingual countries without a single configured suggestion use browser preferences. Chinese uses the Simplified Chinese translation. Arabic switches the page to right-to-left layout.

Cloudflare hosting supplies country metadata. On DirectAdmin, browser-language detection works without extra setup. For country detection, the host must supply a trusted `CF-IPCountry` reverse-proxy header and block spoofed/direct headers before enabling `TRUST_GEOLOCATION_HEADER=true`. Leave this flag unset otherwise. Enabling the flag alone does not create a geolocation service. No visitor GPS permission or paid translation service is needed.

Test a fresh browser profile for regional detection; a previous manual choice deliberately overrides region. Verify manual switching and persistence, unavailable language fallback, France/French, Germany/German, Spain/Spanish, Japan/Japanese, Tanzania/Swahili and Arabic direction. Forms retain original submitted values, and guest-written reviews and personalised proposal text remain in the language supplied. The internal staff dashboard remains English. Public headings, navigation, forms, destination descriptions and itineraries use bundled translations. Legal, health and entry guidance should receive a fluent-speaker review before launch.

New or edited English wording needs matching entries in the language files; the translation coverage check catches missing source entries. Unmatched dynamic business content stays in its original language. This is a visitor-language feature, not separate indexed language URLs: public prerendered pages and the sitemap remain English. Multilingual SEO can be added separately.

## What you can set up on the private Site

Add these values in the site's runtime environment settings. Put secrets in the hosting secret store. Your own Cloudflare deployment uses equivalent Worker variables and secrets.

| Name | What to enter |
|---|---|
| `STAFF_ADMIN_TOKEN` | A random staff password between 32 and 256 characters with no spaces. Store it in your password manager. The dashboard discards it when you sign out or close the page. Rotate it when staff access changes. |
| `RATE_LIMIT_SECRET` | An independent random value with at least 32 characters. It enables request throttling and must be present before receipt emails can send. |
| `WHATSAPP_BUSINESS_NUMBER` | Your approved WhatsApp Business number in full international format, including `+` and the country code. This displays the WhatsApp button on Contact. |
| `RESEND_API_KEY` | A server-only sending key from your Resend account. |
| `RESEND_FROM_EMAIL` | A sender email address on the domain you verified in Resend. |
| `RESERVATIONS_EMAIL` | The team inbox for new enquiry notifications and replies. If blank, client receipts can still send. |

[Verify a sending domain in Resend](https://resend.com/docs/dashboard/domains/introduction) · [Resend send-email API](https://resend.com/docs/api-reference/emails/send-email)

1. Apply both database migrations. The second migration adds the operations tables without replacing the existing enquiry, subscription or payment tables.
2. Open `/staff` on your site. Enter the staff token and submit a test enquiry using an email you control.
3. Check that the enquiry appears in the inbox. Test receipt delivery to the visitor and notification delivery to your reservations inbox. The dashboard records whether the provider accepted a message, whether an attempt failed, or whether the per-address limit suppressed a receipt. A failed delivery leaves the enquiry in the inbox for manual follow-up.
4. Use the dashboard to assign a status and add private notes. A WhatsApp follow-up link appears for visitors who supplied a full international phone number. The link opens a conversation for staff to review and send. Automated WhatsApp messages would require an approved WhatsApp Business Platform account and templates.

### Itineraries, rates, and proposals

- Under **Itineraries**, choose a journey. Enter approved day-by-day plans in English and Spanish and optional seasonal starting prices in USD per person. The checkbox publishes or unpublishes the saved details. Keep a copy of the currently published text before replacing it with a draft.
- In an enquiry, enter the agreed title, itinerary and inclusions to create a private proposal link. Include an approved deposit amount, currency and mode when appropriate. Copy the full link when it is generated, including its fragment. Anyone with that link can view the proposal until it expires or is revoked, so keep personal information out of the proposal text.
- Revoking a proposal removes access to its itinerary and prevents new checkout sessions for the quote. Handle any payment already in progress or any refund through the booking team and Pesapal.
- The online deposit button requires a configured Pesapal account in the same mode as the quote. The traveler enters the email used in their enquiry. Payment is confirmed from Pesapal's verified status.

## Deploy on your own hosting

For the **Node.js / DirectAdmin package**, follow `README.txt` in the ZIP: Node.js 24 recommended, application root outside `public_html`, startup file `app.cjs`, a private persistent SQLite database and HTTPS. No Cloudflare account or D1 database is required for this edition. The Cloudflare instructions below describe the alternative Worker deployment only.

Use the **public build** in the downloadable folder. The existing Site is owner-only and may still contain artwork for internal review. Create a Worker and D1 database in the company's Cloudflare account and follow [Start here](START-HERE.md). The public package starts with an empty database. Arrange a secure export and import separately if you want to retain existing records.

Verify the site on its temporary HTTPS URL. Send sample enquiries, check the staff inbox, copy and revoke a proposal, and test a sample deposit with sandbox credentials when available. Confirm your approved hostname before changing DNS. Keep existing email records and ensure HTTPS works on the chosen hostname.

[Cloudflare Workers custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) · [Cloudflare D1 getting started](https://developers.cloudflare.com/d1/get-started/)

## Billing, measurement, and reviews

| Service | Information or action needed |
|---|---|
| Pesapal | Merchant account access, `PESAPAL_CONSUMER_KEY`, `PESAPAL_CONSUMER_SECRET`, `PESAPAL_IPN_ID`, `PUBLIC_SITE_URL`, and `PESAPAL_MODE=sandbox` for the first test. Register the notification URL as `https://your-domain.example/api/payments/ipn`. Switch to live credentials, `PESAPAL_MODE=live`, and `ENABLE_LIVE_PAYMENTS=true` only after verifying payment, notification and status with a sandbox transaction. |
| Google Analytics | Create a GA4 web stream and set `GOOGLE_ANALYTICS_MEASUREMENT_ID`. Test page views and successful enquiries with consent enabled, and verify the site respects declined consent. |
| Google Ads | Set `GOOGLE_ADS_CONVERSION_ID`, `GOOGLE_ADS_LEAD_LABEL`, and `GOOGLE_ADS_PURCHASE_LABEL` as applicable. Verify successful conversions on your approved landing domain before sending paid traffic. |
| Search Console | Verify the public domain in the company Google account and submit `https://your-domain.example/sitemap.xml`. |
| Reviews | Approve the listing URLs and set `REVIEW_PROFILE_URL` and `TRIPADVISOR_PROFILE_URL`. Enable Google Places API (New) and set `GOOGLE_PLACE_ID` and the server-only `GOOGLE_PLACES_API_KEY` if you want embedded Google reviews. |

[Search Console domain verification](https://support.google.com/webmasters/answer/9008080) · [Pesapal API](https://developer.pesapal.com/how-to-integrate/e-commerce/api-30-json/api-reference)

## Confirm before public launch

- Approve the final public itineraries, rates, camp details, inclusions, booking and cancellation terms, and privacy policy.
- NTA, TATO, CATO, ATTA and ATA logos are bundled locally in the public package. ATA membership was confirmed by the company on 22 November 2026. Confirm the event portrait permission and obtain the school's approval and appropriate parent or guardian permission for the pupils' image. The public bundle includes the school story and excludes those photographs pending approval.
- Assign responsibility for checking new enquiries, rotating the staff token, and answering delivery failures. Decide who may see client records.
- Keep a private D1 export before public releases and test restoration into a separate database. Document who can access or restore backups. Never commit exported customer records to the source repository. [Cloudflare D1 recovery](https://developers.cloudflare.com/d1/reference/time-travel/)

Merchant credentials, Google account IDs, approved business details and public media permissions must come from the company or its authorized providers.
