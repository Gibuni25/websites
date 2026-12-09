# Land of Nature Camps

An independent recreation of [landofnaturecamps.com](https://landofnaturecamps.com/). This project contains only Land of Nature Camp content and targets the `landofnaturecamps.com` domain.

## Stack

- React 19.3
- Vite 8.4
- CSS with mobile-first layouts, reduced-motion support, and no UI framework dependency

All Land of Nature text, links, seasons, accommodation details, and source image URLs are maintained in `src/data.jsx`. Page components and styles are kept in `src/main.jsx` and `src/styles.css`.

## Run locally

Use Node.js 22 or later.

```sh
npm install
npm run dev
```

Open `http://localhost:5173`. Route links match the original site, including its root-level destination pages.

Build for static hosting with:

```sh
npm run build
```

Deploy this project's `dist/` directory to `landofnaturecamps.com`. The build creates static, server-rendered route pages; configure the host to serve directory index files and use the root app as the not-found fallback.

The visitor journey includes a four-step trip planner, mobile enquiry action, breadcrumbs, searchable journal and experiences, and pagination. With no API endpoint configured, enquiry forms open a prefilled email draft.

The homepage follows the wilderness editorial direction in `docs/HOMEPAGE-CONCEPTS.md`. The three concepts are retained for owner review. Keep this project independent from `tarangire-nature-camp/`; the Tarangire link points to its separate domain.

The brief's German, French and Simplified Chinese translations are not included yet because approved professional translations were not supplied. The trade page accepts public partner enquiries only; confidential rates are not displayed, and no agent login is represented until a secure authentication service is configured. Obtain owner approval for the brand direction, camp facts, photography rights and translations before production publication.

### Booking API

Copy `.env.example` to `.env.local` and set `VITE_BOOKING_API_URL` to a public HTTPS endpoint you control. The frontend sends JSON `POST` requests with `action` (`check_availability` or `create_enquiry`), the site's hostname, and a `details` object containing the visitor's selected dates, party size, interests, and contact fields. Return JSON with an optional `message`; availability checks may also return `available: true|false`. Configure CORS for this site's domain.

Keep provider credentials and private API keys on your server. The browser should call your server-side adapter; do not put booking provider secrets in `VITE_*` variables. The actual provider connector remains to be configured with your booking system's endpoint and authentication.

### Search and campaign readiness

`public/robots.txt` and `public/sitemap.xml` belong only to this domain. After deployment, verify that both are reachable at `https://landofnaturecamps.com/robots.txt` and `https://landofnaturecamps.com/sitemap.xml`, then add this domain as its own Google Search Console property and submit the sitemap.

The build prerenders each route with its own title, description, canonical URL, social metadata and page content in the initial HTML response, then hydrates it in the browser. This gives search crawlers and link previews route-specific content without sacrificing the interactive visitor experience.

The booking adapter includes campaign query values (`utm_*`, `gclid`, `gbraid`, `wbraid`) with availability and enquiry requests. Successful API-backed enquiries queue a `generate_lead` data-layer event. Phone, email and WhatsApp links queue `contact_click` events. No Google tag or Tag Manager container is loaded until the owner's verified IDs and privacy/consent approach are supplied. Do not count mailto drafts as completed leads.

Before launch, verify the camp's phone number, response-time promise, facts, testimonials, photography rights, privacy notice, and the live enquiry endpoint. This setup intentionally does not add unverified business schema or account IDs.
