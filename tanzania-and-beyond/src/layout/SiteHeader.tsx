import { ResponsiveImage } from '../features/ResponsiveImage';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe2, Menu, Star, X } from 'lucide-react';
import { siteCopy } from '../content';
import type { Language } from '../content';
import { countries, destinations, discoverCopy } from '../discover-data';
import { ui } from '../interface-copy';
import type { Page } from '../routes';
import { currencies } from '../services';
import type { Currency, Rates } from '../services';
import './discover-menu.css';
import { iconicDestinationIds } from '../iconic-destinations';
import { reviewCopy } from '../review-copy';

const discoverPages = new Set<Page['kind']>(['discover', 'destinations', 'destination', 'country']);
const aboutPages = new Set<Page['kind']>(['about', 'fleet', 'responsible']);

const menuCopy = {
  en: { featured: 'Iconic East African destinations', overview: 'Discover East Africa overview' },
  es: { featured: 'Destinos emblemáticos', overview: 'Guía de África Oriental' },
};

export function Brand() {
  return <a className="brand brand-with-mark" aria-label="Tanzania & Beyond" href="/">
    <ResponsiveImage className="brand-wordmark" src="/media/tanzania-beyond-wordmark.webp" alt="" width="760" height="340" />
  </a>;
}

function DiscoverMenu({ language, page, open }: { language: Language; page: Page['kind']; open: boolean }) {
  const copy = discoverCopy[language];
  const words = menuCopy[language];
  return <div className="discover-menu destination-mega-menu" id="discover-navigation" hidden={!open}>
    <div className="destination-menu-heading"><a className="button button-green destination-menu-button" href="/destinations" aria-current={page === 'destinations' ? 'page' : undefined}>{copy.destinations}</a><span className="destination-menu-legend"><Star size={15} fill="currentColor" aria-hidden="true" />{words.featured}</span></div>
    <div className="destination-menu-countries">
      {(Object.keys(countries) as Array<keyof typeof countries>).map(country => <section className="destination-menu-country" key={country} aria-labelledby={'menu-' + country}>
        <h3 id={'menu-' + country}><a href={'/destinations/' + country}>{countries[country][language]}</a></h3>
        <ul>{destinations.filter(destination => destination.country === country).map(destination => {
          const iconic = iconicDestinationIds.includes(destination.id);
          return <li key={destination.id}><a href={'/destinations/' + destination.id} className={iconic ? 'destination-menu-iconic' : undefined}>
            <span>{destination.name[language]}</span>{iconic && <Star size={13} fill="currentColor" aria-label={words.featured} />}
          </a></li>;
        })}</ul>
      </section>)}
    </div>
    <a className="destination-menu-all" href="/destinations" aria-current={page === 'destinations' ? 'page' : undefined}>{copy.allDestinations}</a>
  </div>;
}

export function SiteHeader({ language, translation, currency, rates, page, onLanguage, onCurrency }: {
  translation?: { ready: boolean; current: string; loading?: boolean; error?: boolean; languages: string[]; name: (code: string) => string; select: (code: string) => void };
  language: Language; currency: Currency; rates: Rates; page: Page['kind'];
  onLanguage: (language: Language) => void; onCurrency: (currency: Currency) => void;
}) {
  const [mobileNav, setMobileNav] = useState(false);
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const discover = useRef<HTMLDivElement>(null);
  const discoverToggle = useRef<HTMLButtonElement>(null);
  const locale = useRef<HTMLDivElement>(null);
  const localeToggle = useRef<HTMLButtonElement>(null);
  const copy = ui[language];
  const nav = siteCopy[language].nav;
  const discoverLabels = discoverCopy[language];
  const safaris = page === 'itinerary' || page === 'safaris';

  useEffect(() => {
    if (!settings && !discoverOpen && !mobileNav) return;

    function closeOutside(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (settings && !locale.current?.contains(target)) setSettings(false);
      if (discoverOpen && !discover.current?.contains(target)) setDiscoverOpen(false);
      if (mobileNav && !navigation.current?.contains(target) && !mobileToggle.current?.contains(target)) setMobileNav(false);
    }

    function closeWithEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (settings) {
        setSettings(false);
        localeToggle.current?.focus();
      } else if (discoverOpen) {
        setDiscoverOpen(false);
        discoverToggle.current?.focus();
      } else if (mobileNav) {
        setMobileNav(false);
        mobileToggle.current?.focus();
      }
    }

    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeWithEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeWithEscape);
    };
  }, [discoverOpen, mobileNav, settings]);

  return <header className="site-header" id="home" data-home-video={page === 'home' || undefined} data-scenic={page === 'safaris' || undefined}>
    <div className="header-utility">
      <div className="container header-utility-row">
        <div className="settings-wrap" ref={locale}>
          <button className="locale-button" type="button" ref={localeToggle} aria-expanded={settings} aria-label={copy.settings}
            aria-controls={settings ? 'site-locale-settings' : undefined}
            onClick={() => { setSettings(!settings); setMobileNav(false); setDiscoverOpen(false); }}>
            <Globe2 size={17} aria-hidden="true" /><span className="notranslate">{(translation?.ready ? translation.current : language).toUpperCase()} <i /> {currency}</span><ChevronDown size={13} aria-hidden="true" />
          </button>
          {settings && <div className="settings-popover" id="site-locale-settings">
            {translation?.ready ? <label>{copy.language}<select className="notranslate" value={translation.current} onChange={event => translation.select(event.target.value)}>
              {translation.languages.map(code => <option key={code} value={code}>{translation.name(code)}</option>)}
            </select>{translation.loading && <small role="status">Loading language…</small>}{translation.error && <small role="alert">Language could not be loaded. Please try again.</small>}</label> : <label>{copy.language}<select value={language} onChange={event => onLanguage(event.target.value as Language)}>
              <option value="en">English</option><option value="es">Español</option>
            </select></label>}
            <label>{copy.currency}<select value={currency} onChange={event => onCurrency(event.target.value as Currency)}>
              {currencies.filter(item => rates[item]).map(item => <option key={item}>{item}</option>)}
            </select></label>
            {currency !== 'USD' && <small>{copy.currencyNote}</small>}
          </div>}
        </div>
      </div>
    </div>
    <div className="container header-row">
      <Brand />
      <div className="header-actions">
        <a className="button button-green header-cta" href="/plan" aria-current={page === 'plan' ? 'page' : undefined}>{nav.plan}</a>
      </div>
      <button className="icon-button mobile-menu" type="button" ref={mobileToggle} aria-label={mobileNav ? copy.close : copy.menu}
        aria-controls="site-navigation" aria-expanded={mobileNav}
        onClick={() => { setMobileNav(!mobileNav); setDiscoverOpen(false); setSettings(false); }}>
        {mobileNav ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
      </button>
      <nav ref={navigation} aria-label={copy.navigation} id="site-navigation" className={mobileNav ? 'nav primary-navigation open' : 'nav primary-navigation'}
        onBlur={event => {
          const next = event.relatedTarget;
          if (mobileNav && next && next !== mobileToggle.current && !event.currentTarget.contains(next)) {
            setMobileNav(false);
            setDiscoverOpen(false);
          }
        }}>
        <a href="/" aria-current={page === 'home' ? 'page' : undefined}>{nav.home}</a>
        <a href="/safaris" aria-current={page === 'safaris' ? 'page' : safaris ? 'location' : undefined}>{reviewCopy.nav.safaris}</a>
        <div className="discover-disclosure" ref={discover} onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setDiscoverOpen(false);
        }}>
          <button type="button" ref={discoverToggle} className="discover-toggle" data-current={discoverPages.has(page) || undefined}
            aria-expanded={discoverOpen} aria-controls="discover-navigation"
            onClick={() => { setDiscoverOpen(!discoverOpen); setSettings(false); }}>
            {discoverLabels.destinations}<ChevronDown size={15} aria-hidden="true" />
          </button>
          <DiscoverMenu language={language} page={page} open={discoverOpen} />
        </div>
        <a href="/activities" aria-current={page === 'activities' || page === 'experience' ? 'page' : undefined}>{reviewCopy.nav.experiences}</a>
        <a href="/stays" aria-current={page === 'stays' || page === 'camp' ? 'page' : undefined}>{reviewCopy.nav.camps}</a>
        <a href="/travel-info" aria-current={page === 'travelInfo' ? 'page' : undefined}>{discoverLabels.travel}</a>
        <a href="/about" aria-current={page === 'about' ? 'page' : aboutPages.has(page) ? 'location' : undefined}>{discoverLabels.about}</a>
        <a href="/travel-advisors" aria-current={page === 'advisors' ? 'page' : undefined}>{reviewCopy.nav.advisors}</a>
        <a href="/contact" aria-current={page === 'contact' ? 'page' : undefined}>{discoverLabels.contact}</a>
        <a href="/plan" className="mobile-plan" aria-current={page === 'plan' ? 'page' : undefined}>{nav.plan}</a>
      </nav>
    </div>
  </header>;
}
