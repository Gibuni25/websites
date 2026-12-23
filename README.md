# Safari camp websites

This repository keeps two independent websites in separate projects. Their source copy, visitor content, and booking experience remain separate.

## Land of Nature Camps

- Project: `land-of-nature-camps/`
- Original domain: [landofnaturecamps.com](https://landofnaturecamps.com/)
- Local development: `cd land-of-nature-camps`, `npm install`, `npm run dev` (port 5173)
- Production build: `npm run build`

## Tarangire Nature Camp

- Project: `tarangire-nature-camp/`
- Original domain: [tarangirenaturecamp.com](https://tarangirenaturecamp.com/)
- Local development: `cd tarangire-nature-camp`, `npm install`, `npm run dev` (port 5174)
- Production build: `npm run build`

Each website has its own package configuration, source files, and deployment settings. Build and deploy them independently to retain their separate domains.

## Tanzania & Beyond

- Project: `tanzania-and-beyond/`
- Safari website with React pages, Node.js/SQLite hosting tools and Cloudflare Worker alternative.
- Setup and packaging: see `tanzania-and-beyond/README.md`.
- Client completion/deployment checklist: `tanzania-and-beyond/client-handover/DEPLOYMENT-ROADMAP.txt`.

This is a separate project; the two camp websites remain independent.
## Hope Girls & Boys School

- Project: `hope-girls-and-boys-school/`
- Preview and deploy configuration: `hope-girls-and-boys-school/vercel.json`. Configure this Vercel project with `hope-girls-and-boys-school` as its Root Directory.
- Local development: `cd hope-girls-and-boys-school`, `npm start`.
- Static build: `npm run build`, output in `dist/`.
