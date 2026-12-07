# Safari Bridge Quest

A responsive, multi-page safari planning site built as a lightweight static website.

## Pages

- `index.html` — rotating wildlife hero, trip introduction form and featured journeys
- `journeys.html` — highlighted routes and searchable country, trip-length and experience filters
- `places.html` — destination overview
- `approach.html` — planning approach and owner/contact/review details marked pending
- `faqs.html` — trip-planning FAQs
- `tanzania.html`, `kenya.html`, `uganda.html`, `rwanda.html`, `burundi.html`, `south-africa.html` — independent destination pages
- `credits.html` — photo attributions, licenses and travel research sources

## Build and preview

Run `node scripts/build-site.mjs`, then serve `dist/` with a static web server. No runtime framework or package installation is needed. The homepage form creates a copyable trip brief in the browser only; it does not send or store visitor information until the business email is confirmed.

The hosted Site is <https://safaribridgequest.alldaybizz.chatgpt.site> and retains owner-only access. The custom domain `safaribridgequest.com` is attached and will become active after the registrar's DNS records are configured and domain verification finishes.

## Content notes

Sample itineraries are original inspiration based on public destination and itinerary research, including [Yellow Zebra Safaris](https://yellowzebrasafaris.com/trips/), [Tanzania Specialist](https://tanzania-specialist.com/itineraries/8-days-tanzania-holiday-a-very-complete-safari-wildebeest-migration/), [Lion King Adventures](https://lionkingadventures.com/6-day-highlights-luxury-crater-serengeti-tarangire/), and [Leopard Tours](https://www.leopard-tours.com/). No affiliation is implied. Route availability, services, operators, accommodation, prices and permits are not confirmed. Current sources are linked on destination pages and collected on the credits page. Burundi is visibly held for current local safety and access verification.

Owner identity, verified operator credentials, business contact, and genuine reviews remain pending until details are supplied. Open-license wildlife photography and licenses are attributed on `credits.html`; images are resized/compressed for page speed. The optional homepage video loads only after the visitor presses play.
