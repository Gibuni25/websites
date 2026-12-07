# Safari site integrations

## Enquiries and subscriptions

The enquiries form stores contact and trip details in `DB.safari_inquiries`. The newsletter form stores unique addresses in `DB.newsletter_subscriptions`. Near-duplicate inquiries remain separate because customers may submit more than one legitimate trip request. The current workflow is to read submissions in the Site's Settings **Database** viewer under binding **DB**, or use the Sites read-only database tools. Records remain available there after a customer closes the site. Newsletter subscriptions and optional inquiry marketing consent are recorded separately. When a verified Resend sender is configured, the Worker sends a transactional acknowledgement and can notify the reservations inbox. Delivery states appear in the staff dashboard. Marketing campaigns require a separate mailing platform. See the [launch and operations guide](../LAUNCH-GUIDE.md).

Set `RATE_LIMIT_SECRET` as a random server-only runtime secret to enable the included request throttling on hosting that supplies `CF-Connecting-IP`. The database stores rolling hashed counters briefly and does not store visitor IP addresses in inquiry or newsletter records.

## Payments

Pesapal hosts the checkout. The Worker stores the transaction, provider tracking and confirmation references, quote amount, currency and verified status in `DB.payments`. Pesapal collects the payment details. The site uses a preapproved booking reference and email to look up the deposit amount, and queries Pesapal directly before treating a payment as paid or reversed.

The first deployment leaves checkout inactive. To test with a merchant account:

1. Configure `PUBLIC_SITE_URL` to the approved absolute HTTPS site origin. Register its `/api/payments/ipn` endpoint with Pesapal and put the notification ID in `PESAPAL_IPN_ID`.
2. Store `PESAPAL_CONSUMER_KEY` and `PESAPAL_CONSUMER_SECRET` as runtime secrets and set `PESAPAL_MODE=sandbox`. A provider IPN requires an endpoint reachable without interactive sign-in. Use an appropriately authorized test environment for the full callback and IPN test.
3. Set a random 32–256 character `BOOKING_ADMIN_TOKEN` as a runtime secret and keep it with the authorized booking team. The quote creation API is disabled until this secret is present. Bookings must be confirmed by the team before issuing a deposit reference.
4. POST to `/api/booking/quotes` with `Authorization: Bearer <operator secret>` and `Content-Type: application/json`. Example request body:

   ```json
   {
     "email": "traveler@example.com",
     "amountMinor": 30000,
     "currency": "USD",
     "mode": "sandbox",
     "expiresInDays": 7
   }
   ```

   This creates a quote for 300 USD. Give the returned reference to the traveler, who enters it with the quoted email at checkout. The currency must be supported by your Pesapal merchant account. No secret or payment reference should be posted into shared source or publicly logged.
5. Complete a sandbox payment and verify the transaction row. Repeated checkout requests reuse the same quote transaction. If an order is in `needs_review` after an ambiguous submission, reconcile it in the merchant dashboard before issuing any replacement quote.
6. When the business is ready, use the approved public site origin and production Pesapal credentials/IPN registration. Set `PESAPAL_MODE=live` and `ENABLE_LIVE_PAYMENTS=true`. Live checkout only accepts explicitly created live quotes.

Pesapal's [API overview](https://developer.pesapal.com/how-to-integrate/e-commerce/api-30-json/api-reference), [order endpoint](https://developer.pesapal.com/how-to-integrate/e-commerce/api-30-json/submitorderrequest), and [verification endpoint](https://developer.pesapal.com/how-to-integrate/e-commerce/api-30-json/gettransactionstatus) document the provider flow.

## Language and estimated currency

The browser selects from eleven bundled languages (en, es, fr, de, it, pt, nl, ar, zh, ja and sw). A saved manual choice wins, followed by a supported country suggestion, browser preferences and English fallback. No translation service or API key is used. Native language files must deploy with the public assets. On Node hosting, country metadata is ignored unless the host securely supplies it and `TRUST_GEOLOCATION_HEADER=true` is set. Rates use USD as the base and [Frankfurter](https://frankfurter.dev/) for estimated EUR, GBP, CAD, AUD and TZS display values. Actual deposit currency and amount come from the confirmed quote. If a recent rate is unavailable, the corresponding estimate falls back to USD.

## Google Analytics, Google Ads and reviews

Set `GOOGLE_ADS_CONVERSION_ID` to the Google Ads tag ID and enter the conversion action labels in `GOOGLE_ADS_LEAD_LABEL` and `GOOGLE_ADS_PURCHASE_LABEL`. These public identifiers are returned by site config. The client owns consent and event delivery. Set `GOOGLE_ANALYTICS_MEASUREMENT_ID` to the GA4 web stream ID. The site loads the Google tag only after consent and sends page views, successful enquiries and confirmed live payments. Review the approved public landing URL, consent flow, and installed actions in Google Ads and GA4 before sending paid traffic. Campaigns and budgets are managed in the Google Ads account.

Set `REVIEW_PROFILE_URL` to an approved external listing. For embedded Google reviews, additionally enable [Places API (New)](https://developers.google.com/maps/documentation/places/web-service/place-details), and configure `GOOGLE_PLACE_ID` and the server-only `GOOGLE_PLACES_API_KEY`. Reviews are retrieved live and are never stored in D1. The UI must preserve the [Google Maps content attribution](https://developers.google.com/maps/documentation/places/web-service/policies#photos-and-review), including the associated author/source links and any supplied visit month.

Set `TRIPADVISOR_PROFILE_URL` to the company's approved Tripadvisor listing to show a direct link.
