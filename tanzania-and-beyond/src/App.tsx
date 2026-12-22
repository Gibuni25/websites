import { lazy, Suspense, useEffect, useState } from 'react';
import { usePageReadiness } from './features/usePageReadiness';
import { useNativeLanguages } from './features/useNativeLanguages';
import { chooseNativeLanguage } from './regional-language';
import { siteCopy } from './content';
import type { Language } from './content';
import { findCamp } from './camps';
import { activities, destinations, discoverCopy } from './discover-data';
import { findJourney } from './journeys';
import type { SignatureJourney } from './journeys';
import { PhotoPreview } from './features/PhotoPreview';
import { StickyPlanner } from './features/StickyPlanner';
import { QuickPlanner } from './features/QuickPlanner';
import { PaymentStatus } from './features/Payments';
import { Newsletter } from './features/Newsletter';
import { PrivacyChoice } from './features/PrivacyChoice';
import { SafariGuide } from './features/SafariGuide';
import { readTripPreferences, tripPath } from './features/trip-preferences';
import type { TravelStyle } from './features/trip-preferences';
import { ui } from './interface-copy';
import { Modal } from './layout/Modal';
import { SiteFooter } from './layout/SiteFooter';
import { SiteHeader } from './layout/SiteHeader';
import { AboutPage, AdvisorsPage, ContactPage, FleetPage, ResponsiblePage } from './pages/Company';
import { ActivitiesPage, DestinationDetailPage, DestinationsPage, DiscoverPage } from './pages/Discover';
import { AccommodationEnquiry } from './pages/AccommodationEnquiry';
import { CountryPage, ExperiencePage, MigrationPage } from './pages/Guides';
import { TravelInfoPage } from './pages/TravelInfo';
import { SafariGuidesPage, JournalPage, TradeResourcesPage, PrivacyPage } from './pages/VisualGuide';
import { HomePage } from './pages/Home';
import { PlanPage } from './pages/Plan';
import { ReviewsPage } from './pages/Reviews';
import { getSafariPath, SafariCatalogue, SafariItinerary } from './pages/Safaris';
import { CampDetailPage, StaysPage } from './pages/Stays';
import { readPage } from './routes';
import { api, configureMeasurement, currencies, getPreference, reportConversion, setPreference } from './services';
import type { Configuration, Currency, Rates } from './services';

const Film = lazy(() => import('./features/Film').then(module => ({ default: module.Film })));

const ProposalPage = lazy(() => import('./pages/Proposal').then(module => ({ default: module.ProposalPage })));
const StaffPage = lazy(() => import('./pages/Staff').then(module => ({ default: module.StaffPage })));

type ModalName = 'movie' | 'privacy' | 'preferences' | 'payment' | 'trip';

function getLanguage(): Language {
  return chooseNativeLanguage(getPreference('language'), null, navigator.languages ?? [navigator.language]);
}

export function App(initial: { pathname?: string; search?: string; language?: Language } = {}) {
  usePageReadiness();
  const [page] = useState(() => readPage(initial.pathname ?? location.pathname));
  const [query] = useState(() => new URLSearchParams(initial.search ?? location.search));
  const [preferences] = useState(() => readTripPreferences(initial.search ?? location.search));
  const [filter, setFilter] = useState<TravelStyle>(preferences.style);
  const [language, setLanguage] = useState<Language>(() => initial.language ?? getLanguage());
  const [currency, setCurrency] = useState<Currency>('USD');
  const [rates, setRates] = useState<Rates>({ USD: 1 });
  const [config, setConfig] = useState<Configuration>();
  const translation = useNativeLanguages(config?.country, page.kind === 'staff', setLanguage);
  const [ads, setAds] = useState(getPreference('measurement') ?? '');
  const paymentId = query.get('payment') || '';
  const [photoOpen, setPhotoOpen] = useState(false);
  const [filmId, setFilmId] = useState('giraffe');
  const [mode, setMode] = useState<ModalName | null>(paymentId ? 'payment' : null);
  const copy = ui[language];
  const words = siteCopy[language];
  const discover = discoverCopy[language];
  const unlisted = page.kind === 'staff' || page.kind === 'proposal';
  const effectiveCurrency = rates[currency] ? currency : 'USD';
  const pageTitle = {
    home: language === 'es' ? 'Safaris en Tanzania' : 'Tanzania Safaris',
    safaris: words.nav.safaris,
    itinerary: page.kind === 'itinerary' ? page.journey.name[language] : words.nav.safaris,
    discover: discover.discover,
    destinations: discover.destinations,
    country: page.kind === 'country' ? page.country : discover.destinations,
    experience: page.kind === 'experience' ? activities.find(item => item.id === page.id)?.title[language] : discover.activities,
    migration: 'Great Migration Seasonal Guide',
    accommodationEnquiry: 'Accommodation Enquiry',
    destination: page.kind === 'destination' ? page.destination.name[language] : discover.destinations,
    stays: discover.stays,
    camp: page.kind === 'camp' ? page.camp.name : discover.stays,
    activities: discover.activities,
    travelInfo: discover.travel,
    about: discover.about,
    safariGuides: 'Meet Our Safari Guides', journal: 'Safari Journal', tradeResources: 'Trade Resource Centre', privacy: 'Website privacy notice',
    fleet: discover.fleet,
    responsible: discover.responsible,
    advisors: discover.advisors,
    contact: discover.contact,
    reviews: words.nav.reviews,
    plan: words.nav.plan,
    staff: 'Staff Dashboard',
    proposal: language === 'es' ? 'Propuesta de safari' : 'Safari Proposal',
    notFound: language === 'es' ? 'Página no encontrada' : 'Page not found',
  }[page.kind];

  useEffect(() => {
    api<Configuration>('/api/config').then(data => {
      setConfig(data);
      const preferred = getPreference('currency');
      setCurrency(currencies.includes(preferred as Currency) ? preferred as Currency : data.currency ?? 'USD');
      return api<{ rates: Rates }>('/api/rates');
    }).then(data => setRates({ ...data.rates, USD: 1 })).catch(() => {});
  }, []);
  useEffect(() => {
    document.title = pageTitle + ' | Tanzania & Beyond';
  }, [language, pageTitle]);
  useEffect(() => { if (!unlisted) configureMeasurement(config?.ads, ads === 'yes'); }, [config, ads, unlisted]);
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  function changeFilter(next: TravelStyle) {
    setFilter(next);
    if (page.kind === 'safaris') {
      const path = tripPath('/safaris', { ...preferences, style: next });
      window.history.replaceState(window.history.state, '', path + location.hash);
    }
  }

  function saveAds(accept: boolean) {
    const answer = accept ? 'yes' : 'no';
    setPreference('measurement', answer);
    setAds(answer);
    setMode(null);
  }

  const activePreferences = { ...preferences, style: filter };
  const safariOptions = {
    language, filter, onFilterChange: changeFilter,
    itineraryHref: (journey: SignatureJourney) => tripPath(getSafariPath(journey.id), activePreferences),
  };
  const adventure = activities.find(item => item.id === query.get('activity'));
  const campInterest = query.get('stay');
  const interest = adventure?.title[language] || (campInterest ? findCamp(campInterest)?.name : undefined) || query.get('interest')?.slice(0, 300);
  const modalTitle = mode === 'trip' ? (language === 'es' ? 'Planea tu viaje' : 'Start planning your trip') : mode === 'movie' ? copy.filmTitle : mode === 'privacy' ? copy.privacyTitle :
    mode === 'preferences' ? copy.preferencesTitle : copy.paymentTitle;

  if (page.kind === 'staff') return <main id="main"><Suspense fallback={<p>Loading staff dashboard…</p>}><StaffPage /></Suspense></main>;
  if (page.kind === 'proposal') return <main id="main"><div className="container proposal-language"><label>Language <select className="notranslate" value={translation.current} onChange={event => translation.select(event.target.value)}>{translation.languages.map(code => <option value={code} key={code}>{translation.name(code)}</option>)}</select></label></div><Suspense fallback={<p>Loading your proposal…</p>}><ProposalPage language={language} locale={translation.current} payments={config?.payments} /></Suspense></main>;

  return <>
    <a href="#main" className="skip">{words.nav.skip}</a>
    <SiteHeader language={language} translation={translation} currency={effectiveCurrency} rates={rates} page={page.kind}
      onLanguage={value => { setLanguage(value); setPreference('language', value); }}
      onCurrency={value => { setCurrency(value); setPreference('currency', value); }} />

    <main id="main">
        {page.kind === 'country' && <CountryPage country={page.country} language={language} />}
        {page.kind === 'experience' && <ExperiencePage id={page.id} language={language} />}
        {page.kind === 'migration' && <MigrationPage />}
      {page.kind === 'accommodationEnquiry' && <AccommodationEnquiry stay={query.get('stay')} />}
      {page.kind === 'home' && <HomePage pauseBackground={mode !== null || photoOpen} language={language} safariOptions={safariOptions} whatsapp={config?.whatsappUrl} reviewOptions={config?.reviews} onFilm={(id = 'giraffe') => { setFilmId(id); setMode('movie'); }} onEnquiry={id => reportConversion(config?.ads, 'lead', id)} />}
      {page.kind === 'safaris' && <SafariCatalogue {...safariOptions} />}
      {page.kind === 'itinerary' && <SafariItinerary journey={page.journey} language={language}
        planHref={tripPath('/plan', preferences, page.journey.id)} catalogueHref={tripPath('/safaris', preferences)} />}
      {page.kind === 'discover' && <DiscoverPage language={language} />}
      {page.kind === 'destinations' && <DestinationsPage language={language} />}
      {page.kind === 'destination' && <DestinationDetailPage language={language} destination={page.destination} />}
      {page.kind === 'stays' && <StaysPage language={language} />}
      {page.kind === 'camp' && <CampDetailPage language={language} camp={page.camp} />}
      {page.kind === 'activities' && <ActivitiesPage language={language} />}
      {page.kind === 'travelInfo' && <TravelInfoPage language={language} />}
      {page.kind === 'about' && <AboutPage language={language} />}
      {page.kind === 'safariGuides' && <SafariGuidesPage />}
      {page.kind === 'journal' && <JournalPage />}
      {page.kind === 'tradeResources' && <TradeResourcesPage />}
      {page.kind === 'privacy' && <PrivacyPage />}
      {page.kind === 'fleet' && <FleetPage language={language} />}
      {page.kind === 'responsible' && <ResponsiblePage language={language} />}
      {page.kind === 'advisors' && <AdvisorsPage language={language} />}
      {page.kind === 'contact' && <ContactPage language={language} whatsapp={config?.whatsappUrl} />}
      {page.kind === 'reviews' && <ReviewsPage language={language} options={config?.reviews} />}
      {page.kind === 'plan' && <PlanPage language={language} preferences={preferences} safari={findJourney(query.get('safari'))?.id}
        destination={destinations.find(item => item.id === query.get('destination'))?.id} interest={interest}
        paymentOptions={config?.payments} onSuccess={id => reportConversion(config?.ads, 'lead', id)} />}
      {page.kind === 'notFound' && <section className="container page-space page-intro"><h1>{pageTitle}</h1><a className="button button-green" href="/safaris">{words.hero.explore}</a></section>}
      <section className="container newsletter-section" aria-label={words.footer.newsletter}><Newsletter copy={copy} /></section>
    </main>

    <SiteFooter language={language} onPrivacy={() => setMode('privacy')} onPreferences={() => setMode('preferences')} />
    <PhotoPreview enabled={!unlisted && mode === null} closeLabel={copy.close} onOpenChange={setPhotoOpen} />
    <SafariGuide language={language} />
    <StickyPlanner language={language} onOpen={() => setMode('trip')} />
    {(config?.ads.conversionId || config?.ads.analyticsId) && !ads && !mode && <aside className="consent-banner"><PrivacyChoice copy={copy} onChoice={saveAds} /></aside>}
    {mode && <Modal key={mode} title={modalTitle} closeLabel={copy.close}
      onClose={() => setMode(null)} className={mode === 'movie' ? 'film-dialog' : mode === 'trip' ? 'planner-dialog' : ''}>
      {mode === 'movie' && <Suspense fallback={<p>Loading safari films…</p>}><Film copy={copy} initialId={filmId} /></Suspense>}
      {mode === 'trip' && <QuickPlanner language={language} idPrefix="floating-trip" whatsapp={config?.whatsappUrl} onSuccess={id => reportConversion(config?.ads, 'lead', id)} />}
      {mode === 'payment' && <PaymentStatus copy={copy} language={language} config={config} paymentId={paymentId} />}
      {mode === 'privacy' && <><h2>{copy.privacyTitle}</h2><p>{copy.privacyText}</p><button className="button button-outline" onClick={() => setMode('preferences')}>{copy.preferencesTitle}</button></>}
      {mode === 'preferences' && <PrivacyChoice copy={copy} onChoice={saveAds} />}
    </Modal>}
  </>;
}
