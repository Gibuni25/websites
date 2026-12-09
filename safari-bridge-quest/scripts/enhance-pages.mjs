import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { countries } from './generate-pages.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFile(path.join(root, file), 'utf8');
const write = (file, html) => writeFile(path.join(root, file), html);
const esc = (s) => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const siteUrl = 'https://safaribridgequest.com';
const seo = {
  'index.html': ['African Safari Journeys & Itineraries | Safari Bridge Quest','Explore sample safari journeys in Tanzania, Kenya, Uganda, Rwanda, Burundi and South Africa. Compare routes and find a trip idea that fits your interests and pace.','tanzania-migration-licensed.jpg'],
  'journeys.html': ['African Safari Itineraries by Country | Safari Bridge Quest','Browse sample African safari itineraries by country, trip length and experience. Compare wildlife, migration, mountain and primate journeys.','tanzania-migration-licensed.jpg'],
  'places.html': ['Safari Destinations in Africa | Safari Bridge Quest','Discover safari planning ideas for Tanzania, Kenya, Uganda, Rwanda, Burundi and South Africa, with links to sample journeys for each destination.','mount-kenya-landscape-licensed.jpg'],
  'approach.html': ['Our Safari Planning Approach | Safari Bridge Quest','See how Safari Bridge Quest shapes sample safari routes around season, travel pace, park time, permits and practical details.','tanzania-migration-licensed.jpg'],
  'faqs.html': ['African Safari Planning FAQs | Safari Bridge Quest','Answers about safari planning, sample itineraries, migration timing, wildlife, permits, country combinations and travel details.','south-africa-kruger-leopard-licensed.jpg'],
  'tanzania.html': ['Tanzania Safari Itineraries | Safari Bridge Quest','Explore sample Tanzania safari routes for the Serengeti, Ngorongoro, Tarangire and Kilimanjaro, with season-aware planning notes.','tanzania-migration-licensed.jpg'],
  'kenya.html': ['Kenya Safari Itineraries | Safari Bridge Quest','Explore sample Kenya safari routes linking Mount Kenya, Amboseli, Rift Valley lakes, Laikipia and the Masai Mara.','mount-kenya-landscape-licensed.jpg'],
  'uganda.html': ['Uganda Safari & Gorilla Trekking Itineraries | Safari Bridge Quest','Explore sample Uganda routes through Kibale, Queen Elizabeth and Bwindi, with official permit guidance and planning notes.','uganda-bwindi-gorilla-licensed.jpg'],
  'rwanda.html': ['Rwanda Safari & Gorilla Trekking Itineraries | Safari Bridge Quest','Explore sample Rwanda journeys combining Kigali, Akagera and Volcanoes National Park, with current permit guidance.','rwanda-volcanoes-gorillas-licensed.jpg'],
  'burundi.html': ['Burundi Travel & Safari Planning Notes | Safari Bridge Quest','Read a research-only Burundi route outline and current travel-planning notes. This itinerary is on hold pending safety and local-access checks.','burundi-lake-tanganyika.jpg'],
  'south-africa.html': ['South Africa Safari Itineraries | Safari Bridge Quest','Explore sample South Africa journeys linking Cape Town, the coast and Greater Kruger safari country, with seasonal planning notes.','south-africa-kruger-leopard-licensed.jpg'],
  'credits.html': ['Sources & Photo Credits | Safari Bridge Quest','Review the open-license wildlife photography, image credits and travel-planning sources used by Safari Bridge Quest.','tanzania-migration-licensed.jpg'],
  'privacy.html': ['Privacy & Data Use | Safari Bridge Quest','Learn what the Safari Bridge Quest website currently does with trip-brief details, video embeds and analytics data.','tanzania-migration-licensed.jpg'],
  'contact.html': ['Contact Safari Bridge Quest | Safari Planning','Contact Safari Bridge Quest by email or phone in Kenya, Tanzania and Uganda to start planning an African safari.','tanzania-migration-licensed.jpg']
};
const pageNames = {'index.html':'Home','journeys.html':'Safari Journeys','places.html':'Places','approach.html':'Our Approach','faqs.html':'FAQs','credits.html':'Sources & Photo Credits','privacy.html':'Privacy & Data Use','contact.html':'Contact'};
for (const country of countries) pageNames[`${country.slug}.html`] = `${country.name} Safaris`;
function addSeo(html, file) {
  const [title, description, photo] = seo[file];
  const canonical = file === 'index.html' ? `${siteUrl}/` : `${siteUrl}/${file}`;
  const imageUrl = `${siteUrl}/assets/${photo}`;
  const breadcrumbNames = file === 'index.html' ? [] : ['Home',pageNames[file]];
  const graph = [
    { '@type':'WebSite','@id':`${siteUrl}/#website`,'url':`${siteUrl}/`,'name':'Safari Bridge Quest','inLanguage':'en' },
    { '@type':'WebPage','@id':`${canonical}#webpage`,'url':canonical,'name':title,'description':description,'isPartOf':{'@id':`${siteUrl}/#website`},'primaryImageOfPage':{'@type':'ImageObject','url':imageUrl} }
  ];
  if (file === 'index.html') graph.push({ '@type':'Organization','@id':`${siteUrl}/#organization`,'name':'Safari Bridge Quest','url':`${siteUrl}/`,'email':['sam@lodgebridge.com','lb@lodgebridge.com','david@lodgebridge.com','higgins@lodgebridge.com'],'contactPoint':[
    {'@type':'ContactPoint','contactType':'safari enquiries','telephone':'+254733154124','areaServed':'KE','email':'sam@lodgebridge.com'},
    {'@type':'ContactPoint','contactType':'safari enquiries','telephone':'+255752154124','areaServed':'TZ','email':'sam@lodgebridge.com'},
    {'@type':'ContactPoint','contactType':'safari enquiries','telephone':'+256775164494','areaServed':'UG','email':'sam@lodgebridge.com'}
  ] });
  if (breadcrumbNames.length) graph.push({ '@type':'BreadcrumbList','itemListElement':breadcrumbNames.map((name,index)=>({'@type':'ListItem','position':index+1,'name':name,'item':index===0?`${siteUrl}/`:canonical})) });
  const metadata = `<link rel="canonical" href="${canonical}"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:site_name" content="Safari Bridge Quest"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${imageUrl}"><meta property="og:image:alt" content="${esc(pageNames[file] || title)} — Safari Bridge Quest"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${imageUrl}"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>`;
  return html.replace(/<title>[\s\S]*?<\/title>/i,`<title>${esc(title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/i,`<meta name="description" content="${esc(description)}">`)
    .replace('</head>',`${metadata}</head>`);
}

const sources = {
  tanzania:{text:'Migration timing is a moving pattern across the Serengeti–Mara ecosystem. TANAPA describes an annual circuit; its current tourism material identifies January–March calving in the southern plains. The specific herd location is never promised.',links:[['TANAPA migration overview','https://www.tanzaniaparks.go.tz/tourism/attractions/the-great-migration-of-wildebeest'],['TANAPA calving-season note','https://www.tanzaniaparks.go.tz/uploads/publications/en-1771310361-TANAPA%20Tourism%20Splash_Issue%20no%202026.pdf']]},
  kenya:{text:'The Maasai Mara is a year-round wildlife destination. The migration most often reaches the Mara around July, but rainfall and grazing move the timing; river crossings are wild events, not scheduled activities. Mount Kenya trekking needs its own dates, guide and acclimatization plan.',links:[['Maasai Mara seasonal guide','https://maasaimara.ke/best-time/'],['Kenya tourism wildlife overview','https://tourkenya.go.ke/wildlife-safaris']]},
  uganda:{text:'Gorilla and chimpanzee permits are date-specific. Uganda Wildlife Authority says foreign non-resident permits must be purchased through an operator licensed by the Uganda Tourism Board. Safari Bridge Quest operator and permit-arrangement details are pending, so no permit or departure is represented as confirmed.',links:[['Uganda Wildlife Authority permit guidance','https://ugandawildlife.org/news/advisory-on-purchase-guidelines-of-gorilla-and-chimpanzee-permits/'],['UWA tracking guidelines','https://ugandawildlife.org/wp-content/uploads/2024/07/Guidelines-for-the-management-of-gorilla-and-chimpanzee-tracking-JULY-2024.pdf']]},
  rwanda:{text:'Rwanda Development Board currently lists a minimum age of 15 for mountain gorilla tracking and a 07:00 reporting time at the park registration centre. Check the official booking portal for current eligibility, fees and permit availability before choosing travel dates.',links:[['Rwanda Development Board tracking details','https://visitrwandabookings.rdb.rw/rdbportal/mountain-gorilla-tracking'],['Visit Rwanda gorilla travel guidance','https://visitrwanda.com/come-visit-the-gorillas/']]},
  burundi:{text:'This route is on hold. As of 5 December 2026, the UK FCDO advises against travel in specified parts of Burundi, including Rusizi Nature Reserve and named routes near Kibira, and warns of limited land-border exit options. This is not a blanket warning for every part of the country; re-check current official advice and local logistics before considering any journey.',links:[['UK FCDO Burundi advice','https://www.gov.uk/foreign-travel-advice/burundi'],['Burundi tourism parks overview','https://tourisme.gov.bi/en/parks-and-reserves/']]},
  'south-africa':{text:'For a Greater Kruger safari, SANParks describes April–September as the dry season: vegetation thins and wildlife can be easier to spot around remaining water, while October–March is warmer and greener. These are broad patterns, not a sighting guarantee.',links:[['SANParks Kruger climate guide','https://www.sanparks.org/parks/kruger/explore/climate'],['SANParks Kruger visitor information','https://www.sanparks.org/parks/kruger/useful-information/vital-information']]}
};

const interests = (country,index) => ({
  tanzania:[['migration','wildlife'],['mountain','wildlife']],
  kenya:[['wildlife','lake'],['mountain','wildlife','culture'],['mountain','wildlife','lake']],
  uganda:[['primates','wildlife'],['primates']],
  rwanda:[['primates','wildlife','culture'],['primates','mountain']],
  burundi:[['lake','culture']],
  'south-africa':[['wildlife','coast','city'],['wildlife']]
}[country] || [])[index] || ['wildlife'];

const routePhotos = {
  tanzania:['tanzania-migration-licensed.jpg','kilimanjaro-landscape-licensed.jpg'],
  kenya:['masai-mara-lions-licensed.jpg','mount-kenya-landscape-licensed.jpg','kilimanjaro-elephants-licensed.jpg'],
  uganda:['uganda-bwindi-gorilla-licensed.jpg','uganda-bwindi-gorilla-licensed.jpg'],
  rwanda:['rwanda-volcanoes-gorillas-licensed.jpg','rwanda-volcanoes-gorillas-licensed.jpg'],
  burundi:['burundi-lake-tanganyika.jpg'],
  'south-africa':['south-africa-kruger-leopard-licensed.jpg','south-africa-kruger-leopard-licensed.jpg']
};
const heroPhotos = [
  'tanzania-migration-licensed.jpg','kilimanjaro-landscape-licensed.jpg','masai-mara-lions-licensed.jpg',
  'kilimanjaro-elephants-licensed.jpg','uganda-bwindi-gorilla-licensed.jpg','rwanda-volcanoes-gorillas-licensed.jpg',
  'burundi-lake-tanganyika.jpg','south-africa-kruger-leopard-licensed.jpg'
];
const heroMarkup = `<img class="hero-visual is-active" data-hero-image src="assets/${heroPhotos[0]}" alt="" aria-hidden="true" fetchpriority="high" decoding="async">`;
const signature = `<section class="bridge-signature"><div class="wrap signature-grid"><span class="signature-mark" aria-hidden="true">01 / 02 / 03</span><div><span class="eyebrow">The Bridge Quest thread</span><h2>Start with one wild thing. Let the rest of the journey connect.</h2></div><p>Migration, mountains, forests or ocean: choose what calls you. Our sample routes join that anchor to complementary landscapes, with enough time to notice the in-between.</p></div></section>`;

for (const file of ['index.html','journeys.html','places.html','approach.html','faqs.html',...countries.map(c=>`${c.slug}.html`)]) {
  let html = await read(file);
  html = html.replaceAll('assets/safari-hero.jpg', 'assets/tanzania-migration-licensed.jpg')
    .replaceAll('assets/mount-kenya-elephants.jpg', 'assets/mount-kenya-landscape-licensed.jpg')
    .replaceAll('assets/uganda-gorillas.jpg', 'assets/uganda-bwindi-gorilla-licensed.jpg')
    .replaceAll('assets/rwanda-gorillas.jpg', 'assets/rwanda-volcanoes-gorillas-licensed.jpg')
    .replaceAll('assets/south-africa-safari.jpg', 'assets/south-africa-kruger-leopard-licensed.jpg');
  html = html.replace('</head>', '<link rel="stylesheet" href="site-enhancements.css"></head>');
  html = html.replace('type="submit">Start planning</button>', 'type="submit">Create my trip brief</button>');
  if (file === 'index.html') {
    html = html.replace('<section class="hero">', `<section class="hero hero-slideshow" data-hero-slideshow>${heroMarkup}`);
    html = html.replace('</section><section class="quick-brief"', `</section>${signature}<section class="quick-brief"`);
    html = html.replace('assets/baby-elephants-video-poster.jpg', 'assets/kenya-baby-elephant-licensed.jpg');
    html = html.replace('Illustrated preview of baby elephants playing near a waterhole', 'Licensed wildlife photograph of a young African elephant in Kenya');
    html = html.replace('<p class="form-result" id="brief-status"', '<p class="pending-contact">Your details stay in this browser. Submit to prepare an email addressed to <a href="mailto:sam@lodgebridge.com">sam@lodgebridge.com</a>; review and send it from your email app.</p><p class="form-result" id="brief-status"');
  }
  if (file === 'journeys.html') {
    const catalog = countries.flatMap((country) => country.routes.map((route,index) => {
      const photo = routePhotos[country.slug]?.[index] || country.image;
      const dayCount = Number(route.length.match(/\d+/)?.[0] || 0);
      const types = interests(country.slug,index);
      const url = `${country.slug}.html#${country.slug}-route-${index+1}`;
      return `<article class="catalog-card" data-route-card data-country="${country.slug}" data-nights="${dayCount}" data-interest="${types.join(' ')}"><a class="catalog-photo" href="${url}"><img loading="lazy" src="assets/${photo}" alt="${esc(route.title)} in ${esc(country.name)}"><span>${esc(country.name)} · ${esc(route.length)}</span></a><div class="catalog-copy"><span class="tag dark-tag">${esc(route.badge)}</span><h3>${esc(route.title)}</h3><p>${esc(route.intro)}</p><p class="catalog-why"><strong>Why it stands out:</strong> ${esc(route.why)}</p><a class="btnline" href="${url}">View this route &nbsp;→</a></div></article>`;
    })).join('');
    const section = `<section class="section trip-finder" id="trip-finder"><div class="wrap"><div class="section-head"><div><span class="eyebrow">Find your route</span><h2>Filter by the kind of wild you want.</h2></div><p>Browse every sample route in one place. Filter by country, trip length or experience.</p></div><form class="journey-filters" id="journey-filters"><div class="field"><label for="filter-country">Country</label><select id="filter-country"><option value="all">All countries</option>${countries.map(c=>`<option value="${c.slug}">${c.name}</option>`).join('')}</select></div><div class="field"><label for="filter-length">Length</label><select id="filter-length"><option value="all">Any length</option><option value="short">Up to 6 nights</option><option value="week">7–9 nights</option><option value="long">10+ nights</option></select></div><div class="field"><label for="filter-interest">Experience</label><select id="filter-interest"><option value="all">Any experience</option><option value="wildlife">Classic wildlife</option><option value="migration">Migration</option><option value="primates">Gorillas & primates</option><option value="mountain">Mountains & highlands</option><option value="lake">Lakes & coast</option><option value="culture">Culture & city</option></select></div><button class="btn dark" type="reset">Clear filters</button></form><p id="filter-count" class="filter-count" role="status" aria-live="polite"></p><div class="catalog-grid">${catalog}</div><p class="filter-empty" id="filter-empty" hidden>No matching sample routes. Try a wider filter.</p><p class="route-caveat">Routes are inspiration only. Availability, services, operators and prices are not yet confirmed.</p></div></section>`;
    html = html.replace('</main>', `${section}</main>`);
  }
  const country = countries.find(c => file === `${c.slug}.html`);
  if (country) {
    const note = sources[country.slug];
    const noteMarkup = `<section class="section source-note-section"><div class="wrap"><aside class="source-note"><div><span class="eyebrow">Planning note · reviewed 6 December 2026</span><p>${note.text}</p></div><div class="source-links"><strong>Check current guidance</strong>${note.links.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`).join('')}</div></aside></div></section>`;
    html = html.replace('</div></section><section class="section" style="padding-top:0">', `</div></section>${noteMarkup}<section class="section" style="padding-top:0">`);
    if (country.slug === 'kenya') html = html.replaceAll('assets/mount-kenya-elephants.jpg', 'assets/mount-kenya-landscape-licensed.jpg');
    if (country.slug === 'burundi') {
      const warning = `<section class="section burundi-hold"><div class="wrap"><div class="safety-alert" role="note"><span class="alert-label">Planning hold · checked 6 December 2026</span><h2>Burundi needs a fresh local safety check before this route can be considered.</h2><p>Current official advice identifies restricted areas and route risks. This sample is not a bookable offer; we will only revisit it after the relevant advisories, local access and operator arrangements are verified.</p><a href="https://www.gov.uk/foreign-travel-advice/burundi" target="_blank" rel="noopener">Read the current FCDO Burundi advice ↗</a></div></div></section>`;
      html = html.replace('</section><section class="section">', `</section>${warning}<section class="section">`);
      html = html.replace('<span class="tag">For the curious</span>', '<span class="tag">Research only</span>');
    }
  }
  if (file === 'approach.html') {
    html = html.replace('</main>', `<section class="section pending-proof"><div class="wrap"><div class="section-head"><div><span class="eyebrow">Details in progress</span><h2>People and proof, added when confirmed.</h2></div><p>No owner biography, reviews, or operator credentials have been invented for this draft.</p></div><div class="pending-grid"><div><strong>Owner & team profiles</strong><span>Pending confirmation</span></div><div><strong>Booking details</strong><span>Pending confirmation</span></div><div><strong>Verified reviews & operator credentials</strong><span>Pending confirmation</span></div></div><p class="route-caveat">The homepage trip brief prepares a draft email but does not send or store visitor details.</p></div></section></main>`);
  }
  await write(file, addSeo(html,file));
}

const credits = [
 ['tanzania-migration-licensed.jpg','Wildebeest Migration in Serengeti National Park, Tanzania','Daniel Rosengren · CC BY 4.0','https://commons.wikimedia.org/wiki/File:Wildebeest_Migration_in_Serengeti_National_Park,_Tanzania.jpg','https://creativecommons.org/licenses/by/4.0/'],
 ['kilimanjaro-landscape-licensed.jpg','Mount Kilimanjaro, Tanzania','Ray in Manila · CC BY 2.0','https://commons.wikimedia.org/wiki/File:Mount_Kilimanjaro,_Tanzania_(51904885703).jpg','https://creativecommons.org/licenses/by/2.0/'],
 ['kilimanjaro-elephants-licensed.jpg','Elephants below Mount Kilimanjaro, Amboseli, Kenya','Lafleursauvage · CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Amboseli_Park_-_Kilimanjaro_elephant.jpg','https://creativecommons.org/licenses/by-sa/4.0/'],
 ['mount-kenya-landscape-licensed.jpg','Mount Kenya landscape','Sara Goldsmith · CC BY 2.0','https://commons.wikimedia.org/wiki/File:Mt_Kenya_landscape.jpg','https://creativecommons.org/licenses/by/2.0/'],
 ['masai-mara-lions-licensed.jpg','Lions in the Maasai Mara','Safari Travel Plus · CC0 1.0','https://commons.wikimedia.org/wiki/File:Lions_Masai_Mara.jpg','https://creativecommons.org/publicdomain/zero/1.0/'],
 ['uganda-bwindi-gorilla-licensed.jpg','Mountain gorilla, Bwindi, Uganda','futureatlas.com · CC BY 2.0','https://commons.wikimedia.org/wiki/File:Mountain_gorilla.jpg','https://creativecommons.org/licenses/by/2.0/'],
 ['rwanda-volcanoes-gorillas-licensed.jpg','Female and baby gorilla, Volcanoes National Park','Derek Keats · CC BY 2.0','https://commons.wikimedia.org/wiki/File:Female_and_baby_gorilla,_Volcanoes_National_Park,_Rwanda_(35825126683).jpg','https://creativecommons.org/licenses/by/2.0/'],
 ['south-africa-kruger-leopard-licensed.jpg','Leopard in a tree, Kruger National Park','Derek Keats · CC BY 2.0','https://commons.wikimedia.org/wiki/File:Leopard_in_a_tree,_Kruger_National_Park_(13878098254).jpg','https://creativecommons.org/licenses/by/2.0/'],
 ['kenya-baby-elephant-licensed.jpg','Young elephant in Tsavo East, Kenya','Biosphereafrika · CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Kenya_-_Baby_elephant.jpg','https://creativecommons.org/licenses/by-sa/4.0/']
];
const creditsRows = credits.map(([file,title,author,source,license])=>`<li><strong>${esc(title)}</strong> — ${esc(author)}. <a href="${source}" target="_blank" rel="noopener">Source file</a> · <a href="${license}" target="_blank" rel="noopener">License</a>. Resized/compressed for the site; original attribution and license retained.</li>`).join('');
const creditsHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Photo credits, open licenses, and itinerary research sources for Safari Bridge Quest."><title>Sources & Photo Credits | Safari Bridge Quest</title><link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="site-enhancements.css"><script defer src="site.js"></script></head><body data-page="credits"><main>${`<section class="image-hero" style="--hero:url('assets/tanzania-migration-licensed.jpg')"><div class="wrap"><p class="crumb"><a href="index.html">Home</a> / Sources & photo credits</p><span class="eyebrow light">Clear sources, clear attribution</span><h1>Photo credits &amp;<br><em>planning notes.</em></h1><p>Photos and practical planning details are credited here so visitors can see where they came from.</p></div></section><section class="section"><div class="wrap"><div class="section-head"><div><span class="eyebrow">Photography</span><h2>Licensed images used on this site.</h2></div><p>Open-license photographs have been optimized for loading speed. Each credit links to its source and license.</p></div><ul class="credit-list">${creditsRows}</ul><div class="note-box"><strong>Video:</strong> the elephant field clip on the homepage is provided by Ewaso Lions and loads only when the visitor presses play. <a href="https://www.youtube.com/watch?v=-V_2bC5HlSk" target="_blank" rel="noopener">View the source video ↗</a></div><p class="route-caveat">The remaining visual assets are temporary generated concept images and are not documentary photographs. Replace them with commissioned or licensed local photography before making location-specific claims about a lodge, guide or wildlife encounter.</p></div></section><section class="section" style="background:#eee9de"><div class="wrap"><div class="section-head"><div><span class="eyebrow">Travel research</span><h2>Official and destination references.</h2></div><p>Routes are original sample outlines. These sources support broad planning notes, not a guarantee of access, wildlife or pricing.</p></div><div class="source-directory">${Object.entries(sources).map(([slug,item])=>`<article><h3>${countries.find(c=>c.slug===slug)?.name || 'Destination'}</h3><p>${esc(item.text)}</p><div>${item.links.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`).join('')}</div></article>`).join('')}</div></div></section></main>${`<footer class="footer"><div class="wrap"><div class="footer-bottom"><span>© <span data-year></span> Safari Bridge Quest</span><span><a href="privacy.html">Privacy & data use</a> · <a href="index.html">Back to home</a></span></div></div></footer>`}</body></html>`}`;
const creditsWithContact = creditsHtml.replace('<span><a href="privacy.html">Privacy & data use</a> · <a href="index.html">Back to home</a></span>','<span><a href="contact.html">Contact</a> · <a href="privacy.html">Privacy & data use</a> · <a href="index.html">Back to home</a></span>');
await write('credits.html', addSeo(creditsWithContact,'credits.html'));

const privacyContent = `<main><section class="image-hero" style="--hero:url('assets/tanzania-migration-licensed.jpg')"><div class="wrap"><p class="crumb"><a href="index.html">Home</a> / Privacy & data use</p><span class="eyebrow light">Clear, simple, current</span><h1>Privacy &amp;<br><em>data use.</em></h1><p>What this website currently does with information you enter or view.</p></div></section><section class="section"><div class="wrap privacy-copy"><div class="privacy-review"><strong>Current site behavior · owner review pending</strong><p>This note describes the site's current features. Safari Bridge Quest contact channels are listed on this page; owner, operator and booking details still need confirmation before bookings are offered.</p></div><h2>Trip-brief form</h2><p>The homepage form asks for a destination, possible travel month, traveller count and email address. When submitted, it creates an email link addressed to sam@lodgebridge.com. Selecting that link opens a draft in your email app. The website does not send the email or save form values to a Safari Bridge Quest account or database; you review the draft and choose whether to send it.</p><p>If no email app is configured, you can copy the trip brief and send it yourself. Information leaves your device only if you choose to send an email.</p><h2>Video and external links</h2><p>The homepage video connects to YouTube only after you press play. YouTube and other linked websites may receive technical information from your browser when you visit them and are governed by their own privacy terms. Research links are external links.</p><h2>Analytics and advertising</h2><p>This site currently has no analytics, Google Ads conversion, remarketing or advertising tags installed. If these are added later, this notice and any consent controls will be updated to describe the data collected, the providers involved and the choices available to visitors.</p><h2>Hosting and contact</h2><p>The site hosting provider may process technical request data to deliver the website under its own service terms. For privacy questions, contact <a href="mailto:sam@lodgebridge.com">sam@lodgebridge.com</a> or call one of the numbers on our <a href="contact.html">contact page</a>.</p><p class="route-caveat">This is a plain-language notice of the website's current behavior, not a final legal privacy policy. The business owner should review it before adding enquiry collection or advertising technologies.</p></div></section></main>`;
let privacyHtml = await read('faqs.html');
privacyHtml = privacyHtml.replace(/<main>[\s\S]*?<\/main>/,privacyContent).replace('data-page="faqs"','data-page="privacy"');
await write('privacy.html',addSeo(privacyHtml,'privacy.html'));

const contactContent = `<main><section class="image-hero" style="--hero:url('assets/tanzania-migration-licensed.jpg')"><div class="wrap"><p class="crumb"><a href="index.html">Home</a> / Contact</p><span class="eyebrow light">Your next journey starts here</span><h1>Let’s talk about<br><em>your safari.</em></h1><p>Tell us what you are hoping to experience. Reach our team by email or choose the regional number that works for you.</p></div></section><section class="section"><div class="wrap"><div class="contact-intro"><span class="eyebrow">Start with a conversation</span><h2>A good first question is all you need.</h2><p>Share a destination, a travel window or even just the moment you are dreaming about. We can use that to begin shaping your route.</p><a class="btn dark" href="mailto:sam@lodgebridge.com?subject=Safari%20planning%20enquiry">Email our team</a></div><div class="contact-grid"><article class="contact-card"><span class="eyebrow">Email</span><h3>Email our team.</h3><div class="contact-email-list"><a class="contact-value" href="mailto:sam@lodgebridge.com">sam@lodgebridge.com</a><a class="contact-value" href="mailto:lb@lodgebridge.com">lb@lodgebridge.com</a><a class="contact-value" href="mailto:david@lodgebridge.com">david@lodgebridge.com</a><a class="contact-value" href="mailto:higgins@lodgebridge.com">higgins@lodgebridge.com</a></div><p>Choose an address to write to our team.</p></article><article class="contact-card"><span class="eyebrow">Kenya</span><h3>Call our Kenya line.</h3><a class="contact-value" href="tel:+254733154124">+254 733 154 124</a></article><article class="contact-card"><span class="eyebrow">Tanzania</span><h3>Call our Tanzania line.</h3><a class="contact-value" href="tel:+255752154124">+255 752 154 124</a></article><article class="contact-card"><span class="eyebrow">Uganda</span><h3>Call our Uganda line.</h3><a class="contact-value" href="tel:+256775164494">+256 775 164 494</a></article></div><p class="route-caveat">These are contact numbers for safari enquiries. Owner profiles, booking terms and operator credentials are being confirmed; itineraries remain sample ideas until details are agreed.</p></div></section></main>`;
let contactHtml = await read('faqs.html');
contactHtml = contactHtml.replace(/<main>[\s\S]*?<\/main>/,contactContent).replace('data-page="faqs"','data-page="contact"');
await write('contact.html',addSeo(contactHtml,'contact.html'));

const lastmod = new Date().toISOString().slice(0,10);
const sitemapFiles = Object.keys(seo);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapFiles.map(file=>`  <url><loc>${file==='index.html'?`${siteUrl}/`:`${siteUrl}/${file}`}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`;
await write('sitemap.xml',sitemap);
await write('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
console.log('Enhanced pages with technical SEO, sitemap/robots, trip finder, privacy note, seasonal sources, credits, pending owner details and homepage slideshow.');
