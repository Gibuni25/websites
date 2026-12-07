# Tanzania & Beyond — source repository

React frontend and Node.js/SQLite self-hosting tools, with a Cloudflare Worker alternative.

## Development

Use Node.js 24 LTS. Run `npm ci`, then `npm run dev`. Run `npm run check` for source checks.

## Build a self-hosted Node package

Run `node scripts/package-node.mjs /absolute/path/to/output` from this directory. Follow `hosting/node/README.txt` and `LAUNCH-GUIDE.md` for production configuration. Set real secrets through hosting environment variables. The current enquiry-only launch still requires the client approvals and live tests in `client-handover/DEPLOYMENT-ROADMAP.txt`.

Generated ZIP downloads, local databases, credentials, dependencies and build output are excluded. Download routes for generated handover archives require regenerating/staging those archives; they are not needed for the customer-facing pages.

The site supports English, Spanish, French, German, Italian, Portuguese, Dutch, Arabic, Chinese, Japanese and Swahili. Country detection depends on trusted hosting metadata, with browser-language fallback and manual selection.

`preview-media/` includes owner-preview images that are excluded from public Node packages pending permission. Do not publish those images without the required approval.

## Original project notes

# Tanzania & Beyond

A React and TypeScript safari site. Cloudflare Workers handles enquiry and newsletter submissions, exchange-rate estimates, configurable reviews, and checkout. A D1 database stores enquiries, subscriptions, approved itineraries, proposals, booking quotes and verified payment status.

## Development

```sh
npm ci
npx wrangler d1 migrations apply DB --local
npm run dev
npm run check
npm run build
```

The build writes the browser app to `dist/client` and the Worker module to `dist/server/index.js`. The local database is separate from the hosted database.

## Content and launch

The safari concepts in `src/journeys.ts` are drawn from the company pack. Final itineraries and pricing are quoted after review. Destination, camp and company content lives in dedicated modules. The site uses supplied camp, fleet and wildlife photographs, licensed destination photos, and Creative Commons footage of Tanzanian wildlife. Sources and licenses are listed under **Photo and film credits** in the footer.

English and Spanish are available. The hosting country selects the initial language and currency where supported. Visitors can override either setting.

The school photograph and event portrait of Lucas are kept in `preview-media/` for the owner-only Site build. Public builds omit those photographs. NTA, TATO, CATO, ATTA and ATA logos are local files in `public/media/` and included in public packages. ATA membership was confirmed by the company on 22 November 2026. Obtain the school's approval and appropriate parent or guardian permission before making the pupils' photograph public, and confirm permission to use the event portrait.

Use the [launch and operations guide](LAUNCH-GUIDE.md) to configure staff access, enquiry email, WhatsApp and external accounts.

Read [the integration guide](server/README.md) for lead retrieval, Pesapal, Google Ads measurement, Google Places reviews, and Tripadvisor listing links.

## Frontend structure

- `src/pages/` contains the homepage, safari catalogue and itineraries, stays, reviews, and trip planner.
- `src/features/` contains reusable features such as the autoplaying film, safari finder, contact forms, guide, and payment controls.
- `src/layout/` contains the shared header, footer, and dialog. The stylesheets in `src/styles/` cover base, layout, components, pages, and responsive styles.
- `src/routes.ts` lists the page routes shared by React and the Worker. Native links support bookmarks, reloads, and browser history.

## Search and measurement at launch

The build prerenders the editorial pages with route-specific descriptions and canonical links. Set `SITE_CANONICAL_ORIGIN` when building for an approved public domain to emit absolute canonical URLs. The Worker serves `/robots.txt` and `/sitemap.xml` using the request origin.

The owner-only preview requires sign-in. Once the approved site is publicly accessible, verify the public domain in Google Search Console, submit its sitemap, and inspect the homepage and ads landing pages. Configure Google tags and check consent, visits and conversions in the relevant Google accounts before sending paid traffic.
