# Hope Girls and Boys School rebuild preview

A lightweight Node.js preview of a parent-focused institutional website redesign guided by the supplied developer brief.

## Run locally

```powershell
cd hope-girls-and-boys-school
npm start
```

Then open http://localhost:4173/.

## Project contents

- `app.js`, `institutional-pages.js`, `content-pages.js`, `styles.css`, and `index.html` power the browser experience.
- The full page transcription remains in the local rebuild workspace. It is excluded from this public package because it contains historical staff personal details the supplied brief says to remove.
- `developer-brief-implementation.md` maps brief requests to the preview and records remaining production requirements.
- `assets/school/` contains local school photos, illustrations, portraits, and logo. `source-manifest.json` maps 72 observed source URLs to local files.
- Vanilla JavaScript provides the gallery, navigation, and preview routes. No runtime packages are required.

The brief’s proposed mission, vision, founder message and selected statistics are visibly marked for review or verification. The source blog had no published articles, so its three parent-focused posts are editorial drafts. Confirm school policies, term dates, curriculum, fees, donation instructions, staff details, map pin and photo permissions before publication.

This preview does not implement secure admissions submission, payment processing, a CMS, analytics, a Kiswahili translation, or a private parent portal. Those need school-approved content and secure production services.


## Vercel

This repository supports the Hope school site in either of these setups:

- For a dedicated Vercel project, set the Root Directory to `hope-girls-and-boys-school`. The project `vercel.json` builds to `dist` and rewrites the site’s client-rendered page routes.
- For a Vercel project rooted at this repository, the root `vercel.json` builds the same site and serves `hope-girls-and-boys-school/dist`.

The project is a static site. `server.js` is only for local preview and is not used as a Vercel server process.
## Deploying to Vercel

The app builds to a self-contained `dist/` folder with no external dependencies. In a dedicated Vercel project connected to the `Gibuni25/websites` repository, set the Root Directory to `hope-girls-and-boys-school`. The local `vercel.json` sets the static build command, output directory and client-route rewrites. The monorepo root also has Vercel configuration for a project whose root directory is the repository itself.

`server.js` is only for local preview. Vercel serves the generated static files directly.
