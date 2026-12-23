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
- `FINAL-LAUNCH-CHECKLIST.md` records what is corrected and what still needs school approval.
- `assets/school/` contains local school photos, illustrations, portraits, and logo. `source-manifest.json` maps 72 observed source URLs to local files.
- Vanilla JavaScript provides the gallery, navigation, and preview routes. No runtime packages are required.

The brief’s proposed mission, vision and founder message are marked for review. Unverified examination results, rankings and enrolment figures are withheld from public pages. The source blog had no published articles, so its three parent-focused posts are editorial drafts. Confirm school policies, term dates, curriculum, fees, donation instructions, staff details, map pin and activity information before publication.

This preview does not implement secure admissions submission, payment processing, a CMS, analytics, a Kiswahili translation, or a private parent portal. Those need school-approved content and secure production services.


## Deploying to Vercel

The app builds to a self-contained `dist/` folder with no external dependencies. In a dedicated Vercel project connected to the `Gibuni25/websites` repository, set the Root Directory to `hope-girls-and-boys-school`. The local `vercel.json` sets the static build command, output directory and client-route rewrites.

Preview builds are set to `noindex` by default. For the official public launch, set the Vercel production environment variable `HOPE_PUBLIC_SITE_LAUNCH=true` after confirming the official domain, privacy and safeguarding pages, contact routes and launch approval. The build then permits indexing and creates an allowing `robots.txt`.

`server.js` is only for local preview. Vercel serves the generated static files directly.
