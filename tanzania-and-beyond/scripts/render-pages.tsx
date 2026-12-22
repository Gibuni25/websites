import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { renderToString } from 'react-dom/server';
import { activities } from '../src/discover-data';
import { countryGuides } from '../src/brief-guides';
import { App } from '../src/App';
import { MediaCredits } from '../src/features/MediaCredits';
import { pagePaths, readPage, unlistedPaths } from '../src/routes';

const metadata: Record<string, [string, string]> = {
  '/accommodation-enquiry': ['Accommodation Enquiry', 'Contact camp reservations about a stay at Land of Nature Camp or Tarangire Nature Camp.'],
  '/staff': ['Staff Dashboard', 'Tanzania & Beyond staff dashboard.'],
  '/proposal': ['Safari Proposal', 'Tanzania & Beyond safari proposal.'],
  '/': ['East Africa Safaris', 'Plan a private, locally guided safari in Tanzania, Kenya, Rwanda or Uganda with our Arusha team.'],
  '/safaris': ['Safari Journeys', 'Compare wildlife, family, beach and trekking safari journeys across East Africa.'],
  '/discover': ['Discover East Africa', 'Explore East African destinations, activities, safari camps and practical travel information.'],
  '/destinations': ['Safari Destinations', 'Explore parks, mountains and the Indian Ocean coast in Tanzania, Kenya, Rwanda and Uganda.'],
  '/stays': ['Where to Stay in East Africa', 'Explore safari camps, lodges, highland stays and coastal hotels across Tanzania, Kenya, Rwanda and Uganda, selected for your route and budget.'],
  '/activities': ['Safari Activities', 'Explore East African game drives, birding, mountain trekking and beach escapes.'],
  '/travel-info': ['Travel Information', 'Read practical guidance on entry, travel health, insurance and packing for an East African safari.'],
  '/reviews': ['Guest Reviews', 'Find guest feedback and review profiles for Tanzania & Beyond.'],
  '/about': ['About Our Safari Company', 'Meet the Arusha team behind Tanzania & Beyond and learn how we plan our East African safaris.'],
  '/safari-guides': ['Meet Our Safari Guides', 'Discover the local guiding approach behind personalised East African safaris.'],
  '/journal': ['Safari Journal', 'Planning insights for wildlife safaris, primate encounters, family journeys and Kilimanjaro.'],
  '/trade-resources': ['Trade Resource Centre', 'Company information, safari journey PDFs and confidential partner resource requests.'],
  '/privacy': ['Website Privacy Notice', 'How Tanzania & Beyond uses enquiry information and website preferences.'],
  '/fleet': ['Our Safari Vehicles', 'See the Tanzania & Beyond fleet of customized Toyota Land Cruisers.'],
  '/responsible-travel': ['Responsible Travel', 'Learn about our work with communities and education in Arusha.'],
  '/travel-advisors': ['Travel Advisor Partnerships', 'Work with our Arusha-based team on private and small-group East African safari itineraries.'],
  '/contact': ['Contact Our Arusha Team', 'Contact Tanzania & Beyond about a trip, safari camp or route in East Africa.'],
  '/plan': ['Plan Your Safari', 'Share your travel dates, destinations and interests to request a tailored safari proposal.'],
};

function pageMetadata(path: string): [string, string] {
  const page = readPage(path);
  if (page.kind === 'country') return [countryGuides[page.country].title, countryGuides[page.country].description];
  if (page.kind === 'experience') { const activity = activities.find(item => item.id === page.id)!; return [activity.title.en, activity.description.en]; }
  if (page.kind === 'migration') return ['Great Migration Seasonal Guide', 'Understand the changing seasonal locations of the Serengeti and Maasai Mara migration.'];
  if (page.kind === 'itinerary') return [page.journey.name.en, page.journey.idea.en];
  if (page.kind === 'destination') return [page.destination.name.en, page.destination.summary.en];
  if (page.kind === 'camp') return [page.camp.name, page.camp.copy.en.summary];
  return metadata[path];
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export async function renderPages() {
  const shell = await readFile('dist/client/index.html', 'utf8');
  const configuredOrigin = process.env.SITE_CANONICAL_ORIGIN;
  const origin = configuredOrigin ? new URL(configuredOrigin).origin : '';
  for (const language of ['en', 'es'] as const) {
    const title = language === 'es' ? 'Créditos' : 'Media credits';
    const content = <main style={{ paddingBlock: '40px' }}><div className="container"><a href="/">Tanzania &amp; Beyond</a><h1 style={{ marginBlock: '24px' }}>{title}</h1></div><MediaCredits language={language} expanded /></main>;
    const page = shell.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '')
      .replace('<html lang="en">', '<html lang="' + language + '">')
      .replace(/<title>.*?<\/title>/, '<title>' + title + ' | Tanzania &amp; Beyond</title>')
      .replace('<div id="root"></div>', () => renderToString(content));
    await writeFile('dist/client/' + (language === 'es' ? 'credits-es.html' : 'credits.html'), page);
  }
  for (const path of [...pagePaths, ...unlistedPaths]) {
    const unlisted = unlistedPaths.some(item => item === path);
    const [pageTitle, description] = pageMetadata(path);
    const title = escapeHtml(pageTitle + ' | Tanzania & Beyond');
    const summary = escapeHtml(description);
    const canonical = escapeHtml(origin + path);
    const rendered = shell
      .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>')
      .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g, (_, prefix) => prefix + summary + '"')
      .replace(/(<meta property="og:title" content=")[^"]*"/, (_, prefix) => prefix + title + '"')
      .replace('</head>', () => unlisted ? '<meta name="robots" content="noindex, nofollow">\n</head>' : '<link rel="canonical" href="' + canonical + '">\n</head>')
      .replace('<div id="root"></div>', () => '<div id="root">' + renderToString(<App pathname={path} search="" language="en" />) + '</div>');
    const filename = path === '/' ? 'dist/client/index.html' : 'dist/client' + path + '.html';
    await mkdir(dirname(filename), { recursive: true });
    await writeFile(filename, rendered);
  }
}
