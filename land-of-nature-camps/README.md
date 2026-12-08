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

Deploy this project's `dist/` directory to `landofnaturecamps.com` and configure the host to serve the SPA entry point for client-side routes.

The visitor journey includes a four-step trip planner, mobile enquiry action, breadcrumbs, searchable journal and experiences, and pagination. With no API endpoint configured, enquiry forms open a prefilled email draft.

The homepage follows the wilderness editorial direction in `docs/HOMEPAGE-CONCEPTS.md`. The three concepts are retained for owner review. Keep this project independent from `tarangire-nature-camp/`; the Tarangire link points to its separate domain.

The brief's German, French and Simplified Chinese translations are not included yet because approved professional translations were not supplied. The trade page accepts public partner enquiries only; confidential rates are not displayed, and no agent login is represented until a secure authentication service is configured. Obtain owner approval for the brand direction, camp facts, photography rights and translations before production publication.

### Booking API

Copy `.env.example` to `.env.local` and set `VITE_BOOKING_API_URL` to a public HTTPS endpoint you control. The frontend sends JSON `POST` requests with `action` (`check_availability` or `create_enquiry`), the site's hostname, and a `details` object containing the visitor's selected dates, party size, interests, and contact fields. Return JSON with an optional `message`; availability checks may also return `available: true|false`. Configure CORS for this site's domain.

Keep provider credentials and private API keys on your server. The browser should call your server-side adapter; do not put booking provider secrets in `VITE_*` variables. The actual provider connector remains to be configured with your booking system's endpoint and authentication.
