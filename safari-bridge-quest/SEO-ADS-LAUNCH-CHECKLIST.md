# Safari Bridge Quest: Search & Ads launch checklist

The code-level SEO foundation is in place. These steps still need external account access or verified business information before Search Console and paid campaigns can be completed.

## Before Google Search setup

- Finish the registrar DNS records for `safaribridgequest.com` and wait for domain and SSL validation to become active.
- Verify the domain in Google Search Console.
- Submit `https://safaribridgequest.com/sitemap.xml` and inspect the homepage, journey hub and country pages.
- Confirm that the homepage and every canonical URL open publicly on the custom domain and that the sitemap matches those URLs.
- Check Search Console after Google crawls the site. Sitemap submission helps discovery but does not guarantee indexing or rankings.

## Before Google Ads

- Add the verified business owner/name and any relevant operator or local licensing credentials. The supplied contact email is journeys@weitosafaris.com. Do not advertise confirmed departures, permits, accommodation, inclusions, prices or availability until verified.
- The trip-brief form now prepares a draft email link to journeys@weitosafaris.com; the visitor must open their mail app and send it. This is a useful handoff but does not provide server-side delivery or reliable conversion measurement.
- For dependable lead capture, connect a secure enquiry handler to the business inbox or CRM, then update the privacy notice to explain the actual collection and retention.
- Create the Google Ads conversion action and configure conversion tracking only after the account IDs and consent approach are known. No Google Ads or analytics tags are currently installed.
- If advertising to regions requiring consent for advertising cookies or personal-data use, configure the appropriate consent controls before enabling conversion or remarketing tags.
- Use the custom domain in the ad's final URL and display URL after DNS is active. Ensure each ad lands on the relevant, working destination page.
- Keep claims clear and factual. The current itineraries are sample ideas, not bookable offers. Burundi remains research-only and on hold for current safety and local-access checks.

## Current technical foundation

- Unique page titles and descriptions, self-referencing canonical URLs, Open Graph and social-card metadata.
- `WebSite`, `WebPage`, homepage `Organization` and breadcrumb JSON-LD using only verified brand and page details.
- `robots.txt`, a custom-domain `sitemap.xml`, and a crawlable multi-page HTML structure.
- A public privacy/data-use page describing the mailto handoff and click-to-load video; current business contact details are published, while owner and operator information remain pending.

Technical setup improves crawlability and landing-page clarity but cannot guarantee search ranking, indexing, ad approval or campaign results.
