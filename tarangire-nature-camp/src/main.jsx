import React, { useEffect, useRef, useState } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { site } from './data.jsx';
import { bookingApiConfigured, sendBookingRequest } from './bookingApi.js';
import { trackContactLink } from './marketing.js';
import './styles.css';

const Arrow = ({ diagonal = false }) => <svg aria-hidden="true" viewBox="0 0 20 20" className="arrow-icon">{diagonal ? <path d="M5 15 15 5M6 5h9v9" /> : <path d="M3 10h13m-5-5 5 5-5 5" />}</svg>;
const image = (src, alt, props = {}) => <img src={src.startsWith('/camp-photos/') && !src.startsWith('/camp-photos/optimized/') ? src.replace('/camp-photos/', '/camp-photos/optimized/') : src} alt={alt} {...props} decoding="async" loading="eager" fetchPriority={props.fetchPriority ?? 'auto'} />;

const pageImageRoutes = ['/properties', '/accommodation', '/experiences', '/dining', '/gallery', '/blog', '/plan-your-trip', '/contact', '/camp-information', '/faqs', '/about', '/conservation', '/destinations', '/special-offers', '/travel-trade', ...site.accommodations.map(([, href]) => href), ...Object.keys(site.storyPages ?? {}), ...site.destinations.map(([, href]) => href)];
const campPhotoRoutes = {
  '/accommodation': '/camp-photos/optimized/tarangire-dji_0215.jpg',
  '/accommodation/double-safari-tent': '/camp-photos/optimized/tarangire-img_5444.jpg',
  '/accommodation/twin-safari-tent': '/camp-photos/optimized/tarangire-img_5459.jpg',
  '/accommodation/family-safari-tent': '/camp-photos/optimized/tarangire-img_5429.jpg',
};
const imageIdentity = (src) => src.replace(/-(?:hd|medium)\.webp(?:\?.*)?$/, '');
const pagePhotos = [...new Map([...site.gallery.images, ...(site.heroImages ?? [])].map((src) => [imageIdentity(src), src.replace('-medium.webp', '-hd.webp')])).values()];
const homepagePhotos = site.heroImages.slice(0, 4);
const pagePhoto = (pathname) => {
  const index = pageImageRoutes.indexOf(pathname);
  const selected = campPhotoRoutes[pathname] ?? (index < 0 ? site.heroImage : pagePhotos[index % pagePhotos.length] ?? site.heroImage);
  return selected.startsWith('/camp-photos/') && !selected.startsWith('/camp-photos/optimized/') ? selected.replace('/camp-photos/', '/camp-photos/optimized/') : selected;
};
const storyPathByTitle = Object.fromEntries(Object.entries(site.storyPages ?? {}).map(([pathname, story]) => [story.title, pathname]));
const stayEnquiryPath = site.id === 'tarangire-nature-camp' ? '/contact' : '/plan-your-trip';

function Brand({ light = false }) {
  return <a className={`brand brand--tarangire${light ? ' brand--light' : ''}`} href="/" aria-label={`${site.name} home`}>
    <img className="brand-logo--tarangire" src="/tarangire-nature-camp-logo.png" alt="" />
    <svg className="brand-emblem brand-emblem--tarangire" aria-hidden="true" viewBox="0 0 180 62" fill="currentColor">
      <g fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 49c9-8 13-17 12-27m-1 15-9-9m10 3 8-10m-8 10 10 1M14 22c4-1 7-3 10-7 3 4 7 6 12 7-3 7-7 10-12 10s-9-3-10-10Z" />
        <path d="M168 50c-8-8-11-17-10-27m1 15 8-9m-9 3-7-9m7 9-9 1m20-11c-4-1-7-3-10-7-3 4-7 6-11 7 2 7 6 10 11 10s8-3 10-10Z" />
        <path d="M47 31c11-10 25-17 42-23 18 6 32 13 44 23l-4 3c-12-8-25-14-40-19-15 5-29 11-40 19l-2-3Z" />
        <path d="M55 32c10 5 21 8 34 8s24-3 35-8v15H55V32Z" />
        <path d="M55 32c11 5 22 7 34 7s24-2 35-7M62 36v18m54-18v18M55 48h69M50 54h79m-71-1 5 4h53l5-4" />
        <path d="M66 37h13v10H66zm25 0h13v17H91zm25 0h13v10h-13z" />
        <path d="M72 37v10m25-10v17m25-17v10M86 54v4m8-4v4" />
        <path d="M7 58h166M39 58l4-7 3 7m87 0 4-7 3 7M19 58l3-5 2 5m133 0 3-5 2 5" />
      </g>
    </svg>
    <span className="brand-wordmark">{site.brand}<span>{site.brandLine}</span></span>
  </a>;
}

function Header({ pathname }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', closeOnEscape);
    const updateScrollState = () => setScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('scroll', updateScrollState);
    };
  }, []);
  const overlay = true;
  return <header className={`site-header${overlay ? ' site-header--overlay' : ''}${overlay && scrolled ? ' site-header--scrolled' : ''}`}><div className="header-inner"><Brand /><button className="menu-toggle" type="button" aria-controls="primary-navigation" aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}><span /><span /></button><nav id="primary-navigation" className={`main-nav${open ? ' main-nav--open' : ''}`} aria-label="Main navigation">{site.navigation.map(([label, href]) => label === 'Accommodation' ? <details className="nav-dropdown" key={label}><summary aria-current={pathname.startsWith(href) ? 'page' : undefined}>{label}</summary><div className="nav-dropdown-menu"><a href={href} onClick={() => setOpen(false)}>All Accommodation</a>{site.accommodations.map(([name, roomHref]) => <a key={roomHref} href={roomHref} onClick={() => setOpen(false)}>{name}</a>)}</div></details> : <a key={label} href={href} aria-current={pathname === href ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</a>)}<a className="nav-cta" href={stayEnquiryPath} onClick={() => setOpen(false)}>Plan Your Stay <Arrow /></a></nav></div></header>;
}

function Hero({ eyebrow, title, lede, photo = site.heroImage, compact = false, stayHref = stayEnquiryPath, stayLabel = 'Plan Your Stay' }) {
  const sampleStyle = !compact;
  const heroPhotos = sampleStyle ? homepagePhotos : [photo];
  const [photoIndex, setPhotoIndex] = useState(0);
  const [visiblePhoto, setVisiblePhoto] = useState(heroPhotos[0] ?? photo);
  const [incomingPhoto, setIncomingPhoto] = useState(null);
  const [incomingVisible, setIncomingVisible] = useState(false);
  const [slideDirection, setSlideDirection] = useState('next');
  const [photosPaused, setPhotosPaused] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const warmedPhotos = useRef(new Map());

  useEffect(() => {
    if (!sampleStyle || heroPhotos.length < 2) return undefined;
    heroPhotos.forEach((src, index) => {
      if (warmedPhotos.current.has(src)) return;
      const image = new window.Image();
      image.decoding = 'async';
      image.fetchPriority = index === 0 ? 'high' : 'low';
      image.src = src;
      warmedPhotos.current.set(src, image);
    });
    return undefined;
  }, [heroPhotos, sampleStyle]);

  useEffect(() => {
    if (compact || photosPaused || heroPhotos.length < 2) return undefined;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setSlideDirection('next');
        setPhotoIndex((index) => (index + 1) % heroPhotos.length);
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [compact, heroPhotos.length, photoIndex, photosPaused]);

  const currentPhoto = heroPhotos[photoIndex % heroPhotos.length] ?? photo;

  useEffect(() => {
    if (currentPhoto === visiblePhoto) return undefined;

    let cancelled = false;
    let finishTimer;
    let image = warmedPhotos.current.get(currentPhoto);
    if (!image) {
      image = new window.Image();
      image.decoding = 'async';
      image.src = currentPhoto;
      warmedPhotos.current.set(currentPhoto, image);
    }

    const beginTransition = () => {
      if (cancelled) return;
      const reveal = () => {
        if (cancelled) return;
        setIncomingPhoto(currentPhoto);
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
          if (cancelled) return;
          setIncomingVisible(true);
          finishTimer = window.setTimeout(() => {
            if (cancelled) return;
            setVisiblePhoto(currentPhoto);
            setIncomingPhoto(null);
            setIncomingVisible(false);
          }, 400);
        }));
      };

      if (typeof image.decode === 'function') image.decode().catch(() => {}).then(reveal);
      else reveal();
    };

    if (image.complete) beginTransition();
    else {
      image.onload = beginTransition;
      image.onerror = beginTransition;
    }

    return () => {
      cancelled = true;
      window.clearTimeout(finishTimer);
    };
  }, [currentPhoto, slideDirection, visiblePhoto]);

  const changePhoto = (direction) => {
    setSlideDirection(direction);
    setPhotoIndex((index) => (index + (direction === 'next' ? 1 : -1) + heroPhotos.length) % heroPhotos.length);
  };

  const feature = site.home.stats[0];
  return <section className={`hero${compact ? ' hero--compact' : ' hero--home'}${sampleStyle ? ' hero--sample' : ''}`}>
    <div className="hero-photo" aria-hidden="true">
      <div key={visiblePhoto} className={`hero-photo-image${incomingVisible ? ` hero-photo-image--outgoing-${slideDirection}` : ''}`} style={{ backgroundImage: `url("${visiblePhoto}")` }} />
      {incomingPhoto && <div key={incomingPhoto} className={`hero-photo-image hero-photo-image--incoming hero-photo-image--incoming-${slideDirection}${incomingVisible ? ' is-visible' : ''}`} style={{ backgroundImage: `url("${incomingPhoto}")` }} />}
    </div>
    <div className="hero-shade" />
    <div className={`hero-layout content-width${sampleStyle ? ' hero-layout--sample' : ''}`}>
      <div className={`hero-copy${sampleStyle ? ' hero-copy--sample' : ''}`}>
        <span className="eyebrow eyebrow--light">{eyebrow}</span>
        <h1 id="page-title" className="hero-title">{title}</h1>
        {sampleStyle && <span className="hero-title-rule" aria-hidden="true" />}
        {lede && <p>{lede}</p>}
        <div className="hero-actions">{sampleStyle ? <><a href="/properties" className="button button--gold">Discover Our Camp <Arrow /></a><a href={stayEnquiryPath} className="button button--outline">Check Availability <Arrow /></a></> : <><a href={stayHref} className="button button--gold">{stayLabel} <Arrow /></a>{!compact && <a href="/properties" className="hero-text-button">Discover the Camp <Arrow /></a>}</>}</div>
      </div>
      {!compact && !sampleStyle && <aside className="hero-feature" aria-label={`${feature[0]} ${feature[1]}`}>
        <span className="hero-feature-label">{site.name}</span>
        <strong>{feature[0]}</strong>
        <span>{feature[1]}</span>
        <span className="hero-feature-location">{site.location}</span>
      </aside>}
    </div>
    {sampleStyle && <a className="hero-scroll hero-scroll--sample" href="#main-content"><svg aria-hidden="true" viewBox="0 0 24 36"><rect x="4" y="2" width="16" height="27" rx="8" /><path d="M12 8v6" /></svg><span>Scroll to Discover</span></a>}
    {sampleStyle && heroPhotos.length > 1 && <div className="hero-carousel-controls" role="group" aria-label="Homepage photo controls">
      <button type="button" className="hero-carousel-arrow" aria-label="Show previous photo" onClick={() => changePhoto('previous')}><Arrow diagonal /></button>
      <span aria-hidden="true">{String(photoIndex + 1).padStart(2, '0')} / {String(heroPhotos.length).padStart(2, '0')}</span>
      <button type="button" className="hero-carousel-arrow" aria-label={photosPaused ? 'Play automatic photo rotation' : 'Pause automatic photo rotation'} onClick={() => setPhotosPaused((paused) => !paused)}>{photosPaused ? <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M7 4l9 6-9 6z" /></svg> : <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M7 5v10m6-10v10" /></svg>}</button>
      <button type="button" className="hero-carousel-arrow" aria-label="Show next photo" onClick={() => changePhoto('next')}><Arrow /></button>
    </div>}
    {!compact && !sampleStyle && <span className="hero-caption">{site.location}</span>}
  </section>;
}

function Footer() {
  function subscribe(event) {
    event.preventDefault();
    const address = new FormData(event.currentTarget).get('email');
    const subject = encodeURIComponent('Safari stories and offers');
    const body = encodeURIComponent(`Please add ${address} to the newsletter for ${site.name}.`);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
  }
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-intro">
          <Brand light />
          <p>{site.footer.description}</p>
          <a className="footer-email" href={`mailto:${site.email}`}>{site.email} <Arrow diagonal /></a>
        </div>
        <div>
          <span className="footer-label">Explore</span>
          <a href="/properties">The Camp</a><a href="/accommodation">Accommodation</a>
          <a href="/experiences">Experiences</a><a href="/dining">Dining</a><a href="/gallery">Gallery</a>
        </div>
        <div>
          <span className="footer-label">Guest Information</span>
          <a href="/camp-information">Getting Here</a><a href="/faqs">FAQs</a>
          <a href="/travel-trade">Travel Trade</a><a href="/contact">Reservations</a>
          <a href="/about">Our Story</a><a href="/conservation">Community</a>
        </div>
        <div className="footer-collection">
          <span className="footer-label">Our Collection</span>
          <a href={site.footer.collectionUrl}>{site.footer.collectionLabel} <Arrow diagonal /></a>
          <span className="footer-label footer-label--gap">Contact</span>
          <a href={stayEnquiryPath}>Plan Your Stay</a>
          <a href={site.domain} target="_blank" rel="noreferrer">{site.domain.replace('https://', '')} <Arrow diagonal /></a>
          <span className="footer-label footer-label--gap">Stay Connected</span>
          <p>{site.footer.journalLine}</p>
          <form className="newsletter-form" onSubmit={subscribe}>
            <label className="visually-hidden" htmlFor="newsletter-email">Email address</label>
            <input id="newsletter-email" name="email" type="email" placeholder="Email address" required />
            <button type="submit" aria-label="Subscribe"><Arrow /></button>
          </form>
        </div>
      </div>
      <div className="footer-bottom"><span>{site.footer.copyright}</span><a href="#top">Top ↑</a></div>
    </footer>
  );
}

function SectionHeading({ eyebrow, title, lede }) {
  return <div className="section-heading">{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2 className="serif-heading">{title}</h2>{lede && <p>{lede}</p>}</div>;
}

function Stats({ entries }) {
  if (!entries?.length) return null;
  return <div className={`stats-row${entries.length > 3 ? ' stats-row--four' : ''}`}>{entries.map(([value, label]) => <div className="stat" key={`${value}-${label}`}><strong>{value}</strong><span>{label}</span></div>)}</div>;
}

function HomePage() {
  const home = site.home;
  const diningSection = site.pages['camp-information'].sections.find(([eyebrow, title]) => /dining/i.test(`${eyebrow} ${title}`));
  const storySection = site.pages.about.sections.find(([eyebrow]) => /founder|story/i.test(eyebrow));
  const offer = site.pages.offers.sections?.[0];
  return <>
    <Hero eyebrow={home.eyebrow} title={home.heading} lede={home.lede} />
    <main className="home-page" id="main-content">
      <section className="opening-story section-pad">
        <div className="content-width opening-story-inner">
          <span className="eyebrow">{home.eyebrow}</span>
          <div className="opening-story-copy">{home.introduction.split('\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          <blockquote>“{home.quote}”</blockquote>
        </div>
      </section>
      <section className="intro-section section-pad">
        <div className="content-width intro-top"><div><span className="eyebrow">The Camp</span><h2 className="serif-heading">{home.campTitle}</h2></div><div className="intro-text"><p>{home.campText}</p><a className="underlined-link" href="/properties">Explore the Camp <Arrow /></a></div></div>
        <div className="content-width"><Stats entries={home.stats} /></div>
        <div className="content-width feature-row">{home.qualities.map(([title, text], index) => <article className="feature-item" key={title}><span className="feature-mark" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <section className="stay-section section-pad"><div className="content-width"><SectionHeading eyebrow={home.accommodationEyebrow} title={home.accommodationTitle} /><div className="room-grid">{home.rooms.map(([title, capacity, photo, href]) => <a className="room-card" key={title} href={href}>{image(photo, title)}<span className="room-card-copy"><span className="room-capacity">{capacity}</span><strong>{title}</strong></span></a>)}</div></div></section>
      <section className="home-editorial section-pad"><div className="content-width"><SectionHeading eyebrow="Life at Camp" title="More than a place to stay" /><div className="home-editorial-grid">
        <article className="home-editorial-card home-editorial-card--dining"><span className="eyebrow">Dining</span><h3>{diningSection?.[1] || 'A Taste of Tanzania'}</h3><p>{diningSection?.[2]?.split('\n')[0] || 'Discover the dining experience at camp.'}</p><a className="underlined-link" href="/dining">Explore dining <Arrow /></a></article>
        <article className="home-editorial-card"><span className="eyebrow">Our Story</span><h3>{site.pages.about.title}</h3><p>{storySection?.[2]?.split('\n')[0] || site.pages.about.lede}</p><a className="underlined-link" href="/about">Meet the camp <Arrow /></a></article>
        {site.id === 'land-of-nature' && <article className="home-editorial-card"><span className="eyebrow">Our Impact</span><h3>{site.pages.conservation.title}</h3><p>{site.pages.conservation.lede}</p><a className="underlined-link" href="/conservation">Read our impact story <Arrow /></a></article>}
        {site.id === 'tarangire-nature-camp' && <article className="home-editorial-card"><span className="eyebrow">Our Community</span><h3>{site.pages.conservation.title}</h3><p>{site.pages.conservation.lede}</p><a className="underlined-link" href="/conservation">Explore our community story <Arrow /></a></article>}
      </div></div></section>
      <section className="migration-section section-pad"><div className="content-width migration-grid"><div><SectionHeading eyebrow={home.migrationEyebrow} title={home.migrationTitle} lede={home.migrationText} />{home.migrationLink && <a className="underlined-link" href={home.migrationHref}>{home.migrationLink} <Arrow /></a>}</div><div className="season-list">{home.migration.map((season) => { const [label, months, title, description] = season.length === 4 ? season : [null, season[0], season[1], season[2]]; return <article className="season-item" key={months}><span>{label ? `${label} · ${months}` : months}</span><div><h3>{title}</h3><p>{description}</p></div></article>; })}</div></div></section>
      <section className="experience-section section-pad"><div className="content-width"><SectionHeading eyebrow="Experiences" title={home.experiencesTitle} lede={home.experiencesIntro} /><div className="experience-grid">{home.experiences.map(([title, text], index) => <article className="experience-card" key={title}><span className="experience-index">{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{text}</p><a href={storyPathByTitle[title] ?? '/experiences'}>Learn more <Arrow /></a></article>)}</div><a className="underlined-link" href="/experiences">View All Experiences <Arrow /></a></div></section>
      {home.seasons.length > 0 && <section className="best-time-section section-pad"><div className="content-width"><SectionHeading eyebrow="Best Time to Visit" title={home.bestTimeTitle} /><div className="best-time-grid">{home.seasons.map(([title, months, tag, text]) => <article key={title}><span className="eyebrow">{title}</span><h3>{months}</h3><strong>{tag}</strong><p>{text}</p></article>)}</div></div></section>}
      {home.dayAtCamp?.length > 0 && <section className="day-at-camp section-pad"><div className="content-width"><SectionHeading eyebrow="An Inspiration, Not a Fixed Itinerary" title={home.dayAtCampTitle} /><div className="best-time-grid">{home.dayAtCamp.map(([time, text]) => <article key={time}><span className="eyebrow">{time}</span><p>{text}</p></article>)}</div></div></section>}
      <section className="plan-section section-pad"><div className="content-width"><SectionHeading eyebrow="Before You Go" title="Plan Your Stay" lede={home.planCopy} /><div className="plan-card-grid">{home.planLinks.map(([title, text, url]) => <a className="plan-card" href={url} key={title}><span className="eyebrow">{title}</span><p>{text}</p><span className="plan-link">{title} <Arrow /></span></a>)}</div></div></section>
      {home.reviews.length > 0 && <section className="reviews-section section-pad"><div className="content-width"><SectionHeading eyebrow="Guest Reviews" title="Stories from the Wild" lede="Hear from travellers who have experienced the magic firsthand."/><div className="review-grid">{home.reviews.map(([quote, name, country]) => <blockquote key={name}><span aria-label="Five stars">★★★★★</span><p>“{quote}”</p><footer>{name}<small>{country}</small></footer></blockquote>)}</div></div></section>}
      {offer && <section className="offers-preview section-pad"><div className="content-width offers-preview-inner"><div><span className="eyebrow">Seasonal Offers</span><h2 className="serif-heading">{offer[0]}</h2><p>{offer[2]}</p></div><a className="button button--dark" href="/special-offers">Explore current offers <Arrow /></a></div></section>}
      <section className="journal-section section-pad"><div className="content-width"><div className="section-heading section-heading--split"><SectionHeading eyebrow="From the Journal" title="Safari Stories & Travel Guides"/><a className="underlined-link" href="/blog">Read the Journal <Arrow /></a></div><div className="journal-grid">{home.journal.map(([date, title, text]) => <a href={storyPathByTitle[title] ?? '/blog'} className="journal-card" key={title}><span>{date}</span><h3>{title}</h3><p>{text}</p><strong>Read more <Arrow /></strong></a>)}</div></div></section>
      <section className="collection-promo section-pad"><div className="content-width"><span className="eyebrow">Land of Nature Collection</span><h2 className="serif-heading">Two Extraordinary Wildernesses. One Philosophy.</h2><p>Tarangire Nature Camp brings ancient baobabs, remarkable elephants and wilderness after dark. Land of Nature Camp, Serengeti offers endless plains, remarkable wildlife and timeless African landscapes.</p><a className="underlined-link" href={site.footer.collectionUrl}>Discover Land of Nature Camp, Serengeti <Arrow diagonal /></a></div></section>
      <section className="closing-section"><div className="content-width closing-inner"><span className="eyebrow eyebrow--light">Begin Your Journey</span><h2 className="serif-heading">{home.closingTitle}</h2><p>{home.closingText}</p><div className="hero-actions"><a href={stayEnquiryPath} className="button button--gold">Plan Your Stay <Arrow /></a><a href="/properties" className="hero-text-button">Discover the Camp <Arrow /></a></div></div></section>
    </main>
  </>;
}

function PageIntro({ page }) {
  if (!page.quote && !page.stats) return null;
  return <section className="page-intro content-width">{page.quote && <blockquote>“{page.quote}”</blockquote>}{page.stats && <Stats entries={page.stats} />}</section>;
}

function DestinationCards() {
  return <section className="content-width destination-cards" aria-label="Safari destinations">
    {site.destinations.map(([name, href]) => {
      const destination = site.destinationPages?.[href];
      if (!destination) return null;
      return <a className="destination-card" href={href} key={href}>
        <span className="eyebrow">Destination</span><h2>{name}</h2>
        <p>{destination.lede}</p>
        <span className="underlined-link">Explore <Arrow /></span>
      </a>;
    })}
  </section>;
}

function formatBody(text) {
  return text.split('\n').filter(Boolean).map((line, i) => {
    const sep = line.indexOf('|');
    if (sep >= 0) return <div className="fact-line" key={i}><strong>{line.slice(0, sep)}</strong><span>{line.slice(sep + 1)}</span></div>;
    return <p key={i}>{line}</p>;
  });
}

function SearchableList({ items, pageSize = 6, label, renderItem }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const normalized = query.trim().toLocaleLowerCase();
  const filtered = items.filter((item) => item.searchText.toLocaleLowerCase().includes(normalized));
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  return <>
    <div className="listing-toolbar"><label className="listing-search"><span className="visually-hidden">Search {label}</span><svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/></svg><input type="search" value={query} placeholder={`Search ${label.toLowerCase()}`} onChange={(event) => { setQuery(event.target.value); setPage(1); }} /></label><span className="listing-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'result' : 'results'}</span></div>
    {visible.length ? <div className="listing-results">{visible.map(renderItem)}</div> : <p className="listing-empty">No {label.toLowerCase()} match “{query}”. Try a different search.</p>}
    {pageCount > 1 && <nav className="pagination" aria-label={`${label} pages`}><button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Previous</button><span>Page {page} of {pageCount}</span><button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Next</button></nav>}
  </>;
}

function SiteForm() {
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const requestedRoom = typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('room') ?? '';
  const initialRoom = site.accommodations.some(([name]) => name === requestedRoom) ? requestedRoom : '';
  function submit(event) {
    event.preventDefault();
    const details = [...new FormData(event.currentTarget).entries()].reduce((result, [key, value]) => {
      if (Object.hasOwn(result, key)) result[key] = Array.isArray(result[key]) ? [...result[key], value] : [result[key], value];
      else result[key] = value;
      return result;
    }, {});
    if (details.arrival && details.departure && details.departure <= details.arrival) {
      setStatus('Please choose a departure date after your arrival date.');
      return;
    }
    setSending(true); setStatus('');
    sendBookingRequest('create_enquiry', details).then((result) => {
      if (result.configured) setStatus(result.message || 'Thank you. Your enquiry has been received.');
      else {
        const fields = Object.entries(details).map(([key, value]) => `${key}: ${value}`).join('\n');
        const subject = encodeURIComponent(`Accommodation enquiry — ${site.name}`);
        const body = encodeURIComponent(`Hello ${site.name},\n\n${fields}\n\nThank you.`);
        window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
        setStatus('Your email app is opening with your enquiry.');
      }
    }).catch((error) => setStatus(error.message)).finally(() => setSending(false));
  }
  return <form className="trip-form" onSubmit={submit}><label>Full Name *<input name="name" placeholder="Your name" autoComplete="name" required /></label><label>Email *<input name="email" type="email" placeholder="you@email.com" autoComplete="email" required /></label><label>Phone / WhatsApp<input name="phone" type="tel" autoComplete="tel" /></label><label>Country<input name="country" autoComplete="country-name" /></label><label>Arrival date<input name="arrival" type="date" /></label><label>Departure date<input name="departure" type="date" /></label><label>Adults<input name="adults" type="number" min="1" defaultValue="2" /></label><label>Children<input name="children" type="number" min="0" defaultValue="0" /></label><label className="form-wide">Preferred accommodation<select name="accommodation" defaultValue={initialRoom}><option value="">Not sure yet</option>{site.accommodations.map(([name]) => <option key={name} value={name}>{name}</option>)}</select></label><label className="form-wide">Booking through<select name="booking_channel"><option value="direct">Direct guest enquiry</option><option value="travel_trade">Tour operator or destination management company</option></select></label><label className="form-wide">Dietary requirements or other stay details<textarea name="message" rows="3" /></label>{status && <p className="form-status form-wide" role="status">{status}</p>}<button className="button button--dark form-wide" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send Stay Enquiry'} <Arrow /></button></form>;
}

function PlanForm() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState({ accommodation: '', adults: '2', children: '0', booking_channel: 'direct' });
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const stages = ['Accommodation', 'Dates & Group', 'Contact', 'Review Stay Request'];
  const change = (event) => { setStatus(''); setValues((current) => ({ ...current, [event.target.name]: event.target.value })); };

  function advance(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    if (step === 1 && bookingApiConfigured) {
      setSending(true); setStatus('Checking availability…');
      sendBookingRequest('check_availability', values).then((result) => {
        setStatus(result.message || (result.available === false ? 'Those dates may be unavailable. We can suggest alternatives when you enquire.' : 'Dates checked. Continue to share your contact details.'));
        setStep(2);
      }).catch((error) => { setStatus(`${error.message} You can still send your enquiry and we’ll confirm the dates.`); setStep(2); }).finally(() => setSending(false));
      return;
    }
    setStatus(''); setStep((current) => Math.min(current + 1, stages.length - 1));
  }

  async function send(event) {
    event.preventDefault();
    setSending(true); setStatus('');
    try {
      const result = await sendBookingRequest('create_enquiry', values);
      if (result.configured) { setStatus(result.message || 'Thank you. Your accommodation enquiry has been received.'); return; }
      const fields = Object.entries(values).map(([key, value]) => `${key}: ${value || '—'}`).join('\n');
      const subject = encodeURIComponent(`Accommodation enquiry — ${site.name}`);
      const body = encodeURIComponent(`Hello ${site.name},\n\n${fields}\n\nThank you.`);
      window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
      setStatus('Your email app is opening with your stay enquiry.');
    } catch (error) { setStatus(error.message); }
    finally { setSending(false); }
  }

  const setField = (name, props = {}) => ({ name, value: values[name] ?? '', onChange: change, ...props });
  return <div className="plan-form-wrap">
    <div className="plan-progress" aria-label="Stay enquiry progress">{stages.map((label, index) => <span className={index <= step ? 'is-active' : ''} key={label}><i>{index + 1}</i>{label}</span>)}</div>
    <form className="trip-form plan-wizard" onSubmit={step === stages.length - 1 ? send : advance}>
      {step === 0 && <>
        <div className="plan-step-heading"><span className="eyebrow">Step 1</span><h3>What accommodation are you considering?</h3><p>This enquiry is for a stay at Tarangire Nature Camp.</p></div>
        <label className="form-wide">Preferred tent type<select {...setField('accommodation')}><option value="">I’m not sure yet</option>{site.accommodations.map(([title]) => <option key={title} value={title}>{title}</option>)}</select></label>
      </>}
      {step === 1 && <>
        <div className="plan-step-heading"><span className="eyebrow">Step 2</span><h3>When are you travelling?</h3><p>Approximate dates are fine — we can be flexible.</p></div>
        <label>Arrival Date<input {...setField('arrival', { type: 'date' })} /></label><label>Departure Date<input {...setField('departure', { type: 'date', min: values.arrival || undefined })} /></label>
        <div className="plan-step-heading"><span className="eyebrow">Who’s travelling?</span><p>Tell us about your group so we can plan accordingly.</p></div>
        <label>Adults<input {...setField('adults', { type: 'number', min: 1 })} /></label><label>Children (under 16)<input {...setField('children', { type: 'number', min: 0 })} /></label>
      </>}
      {step === 2 && <>
    <div className="plan-step-heading"><span className="eyebrow">Step 3</span><h3>How do we reach you?</h3><p>We’ll send your stay-enquiry response to this email.</p></div>
        <label className="form-wide">Full Name *<input {...setField('name', { autoComplete: 'name', required: true, placeholder: 'Your name' })} /></label>
        <label>Email *<input {...setField('email', { type: 'email', autoComplete: 'email', required: true, placeholder: 'you@email.com' })} /></label>
        <label>Phone / WhatsApp<input {...setField('phone', { type: 'tel', autoComplete: 'tel', placeholder: '+1 234 567 890' })} /></label>
        <label className="form-wide">Country<input {...setField('country', { autoComplete: 'country-name', placeholder: 'Your country' })} /></label>
        <label className="form-wide">Booking through<select {...setField('booking_channel')}><option value="direct">Direct guest enquiry</option><option value="travel_trade">Tour operator or destination management company</option></select></label>
        <label className="form-wide">Anything else you'd like us to know?<textarea {...setField('message')} rows="3" /></label>
      </>}
      {step === 3 && <>
        <div className="plan-step-heading"><span className="eyebrow">Step 4</span><h3>Review Your Stay Request</h3><p>Check your details, then send your accommodation enquiry to reservations.</p></div>
        <div className="plan-review">{[['Accommodation', ['accommodation']], ['Dates & Group', ['arrival', 'departure', 'adults', 'children']], ['Contact', ['name', 'email', 'phone', 'country', 'booking_channel']], ['Message', ['message']]].map(([group, keys]) => <section key={group}><h4>{group}</h4><button type="button" onClick={() => setStep(group === 'Accommodation' ? 0 : group === 'Dates & Group' ? 1 : 2)}>Edit</button><dl>{keys.map((key) => <React.Fragment key={key}><dt>{key[0].toUpperCase() + key.slice(1).replace('_', ' ')}</dt><dd>{values[key] || '—'}</dd></React.Fragment>)}</dl></section>)}</div>
        <p className="form-privacy">Your details will be used to handle this accommodation enquiry.</p>
      </>}
      {status && <p className="form-status form-wide" role="status">{status}</p>}<div className="plan-form-actions">{step > 0 && <button className="button button--outline" type="button" onClick={() => setStep((current) => current - 1)}>Back</button>}<button className="button button--dark" type="submit" disabled={sending}>{sending ? 'Please wait…' : step === stages.length - 1 ? 'Send Stay Enquiry' : 'Continue'} <Arrow /></button></div>
    </form>
  </div>;
}

function DetailsPage({ page, pageKey, pathname }) {
  const experiences = page.experiences ?? site.home.experiences;
  const roomEnquiryHref = page.roomName ? `${stayEnquiryPath}?room=${encodeURIComponent(page.roomName)}` : stayEnquiryPath;
  const roomEnquiryLabel = page.roomName ? 'Check Availability' : 'Plan Your Stay';
  const showSections = !['gallery', 'blog', 'contact', 'plan-your-trip'].includes(pageKey);
  return (
    <>
      <Hero compact eyebrow={page.eyebrow} title={page.title} lede={page.lede} photo={page.photo ?? pagePhoto(pathname)} stayHref={roomEnquiryHref} stayLabel={roomEnquiryLabel} />
      <main id="main-content">
        <nav className="breadcrumbs content-width" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">{page.eyebrow || page.title}</span></nav>
        <PageIntro page={page} />
        {pageKey === 'camp-information' && <div className="content-width fact-sheet-download"><a className="button button--dark" href="/tarangire-nature-camp-fact-sheet.html" download>Download Camp Fact Sheet <Arrow /></a></div>}
        {pageKey === 'accommodation' && <section className="content-width accommodation-list"><div className="room-grid">{site.accommodations.map(([name, href]) => { const room = site.home.rooms.find((entry) => entry[3] === href); return <a className="room-card" href={href} key={href}>{room && image(room[2], name)}<span className="room-card-copy"><span className="room-capacity">{room?.[1] ?? 'Accommodation'}</span><strong>{name}</strong></span></a>; })}</div><p>Explore each tent type and send an enquiry with your preferred accommodation. Your room choice will carry into the enquiry form.</p></section>}
        {pageKey === 'story' && (page.date || page.readTime) && <div className="content-width story-meta"><span>{page.date}</span><span>{page.readTime}</span></div>}
        {pageKey === 'properties' && <section className="content-width property-feature"><a className="property-feature-card" href="/properties/tarangire-nature-camp-property">{image(site.heroImage, `${site.name} accommodation`)}<span><span className="eyebrow">Tarangire National Park</span><strong>{site.name}</strong><span>{site.pages.properties.lede}</span><span className="underlined-link">Explore the camp <Arrow /></span></span></a></section>}
        {page.gallery && <section className="content-width gallery-page property-gallery"><div className="gallery-toolbar"><span>Through the Lens</span><span>{page.galleryCount} photographs</span></div><div className="gallery-grid">{site.gallery.images.slice(0, page.galleryCount).map((src, index) => <a key={`${src}-${index}`} href={src} target="_blank" rel="noreferrer" aria-label={`Open camp photograph ${index + 1}`}>{image(src, `${site.name} camp photograph ${index + 1}`, { loading: 'lazy' })}</a>)}</div></section>}
        {pageKey === 'gallery' && (
          <section className="content-width gallery-page">
            <div className="gallery-toolbar"><span>Collection</span><span>{site.gallery.count} photographs</span></div>
            <div className="gallery-grid">{site.gallery.images.map((src, i) => <a key={`${src}-${i}`} href={src} target="_blank" rel="noreferrer" aria-label={`Open photograph ${i + 1}`}>{image(src, `${site.name} gallery photograph ${i + 1}`, { loading: 'lazy' })}</a>)}</div>
            <p className="gallery-hint">Swipe or tap arrows to navigate</p>
          </section>
        )}
        {pageKey === 'destinations' && <DestinationCards />}
        {pageKey === 'blog' && (
          <section className="content-width journal-page">
            <span className="eyebrow">Travel Journal</span>
            <SearchableList label="Stories" pageSize={2} items={Object.entries(site.storyPages ?? {}).filter(([href]) => href.startsWith('/blog/')).map(([href, story]) => ({ href, date: story.date ?? story.eyebrow, title: story.title, text: story.lede, searchText: `${story.date ?? story.eyebrow} ${story.title} ${story.lede}` }))} renderItem={(story) => <article className="journal-card" key={story.title}><span>{story.date}</span><h2>{story.title}</h2><p>{story.text}</p><a href={story.href}>Read this story <Arrow /></a></article>} />
          </section>
        )}
        {pageKey === 'contact' && (
          <section className="content-width contact-page">
            <div><SectionHeading eyebrow="Enquiry Form" title="Send an Accommodation Enquiry" lede="Share your preferred dates and stay details. Our team will review your request and reply with availability and next steps." /><SiteForm /></div>
            <aside className="contact-details"><h2 className="serif-heading">Contact Details</h2><dl><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd><dt>Location</dt><dd>{site.location}</dd><dt>Directions</dt><dd><a href={site.mapUrl} target="_blank" rel="noreferrer">View the approximate camp location in Google Maps</a></dd></dl>{page.quote && <blockquote>“{page.quote}”</blockquote>}</aside>
          </section>
        )}
        {pageKey === 'plan-your-trip' && (
          <section className="content-width trip-page">
            <div><SectionHeading eyebrow="Stay Enquiry" title="Plan Your Stay" lede="Share your preferred dates, accommodation and group details. Your stay is not confirmed until reservations replies." /><PlanForm /></div>
            <aside className="contact-details"><h2 className="serif-heading">Getting Here</h2><p>Tarangire Nature Camp is approximately 120 km from Arusha. Road times vary with route and conditions.</p><a href={site.mapUrl} target="_blank" rel="noreferrer">Open the approximate camp location in Google Maps <Arrow diagonal /></a><p>You can also contact us at <a href={`mailto:${site.email}`}>{site.email}</a>.</p></aside>
          </section>
        )}
        {showSections && <section className="content-width details-sections">{page.sections?.map(([eyebrow, title, body], index) => <article className="details-section" key={`${eyebrow}-${title}-${index}`}><span className="eyebrow">{eyebrow}</span>{title && <h2 className="serif-heading">{title}</h2>}<div className="details-body">{formatBody(body)}</div></article>)}</section>}
        {page.faqs && (
          <section className="content-width faq-list">{page.faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><div>{formatBody(answer)}</div></details>)}<h2 className="serif-heading">Still Have Questions?</h2><h3>We're Happy to Help</h3><p>Our team is available to answer any additional questions about your safari.</p><a className="underlined-link" href="/contact">Contact Us <Arrow /></a></section>
        )}
        {pageKey === 'travel-trade' && <section className="content-width trade-enquiry"><SectionHeading eyebrow="Travel Trade" title={page.title} lede={page.lede} /><a className="button button--dark" href="/tarangire-nature-camp-fact-sheet.html" download>Download Camp Fact Sheet <Arrow /></a><a className="button button--outline" href={`mailto:${site.email}?subject=${encodeURIComponent(`Travel trade enquiry — ${site.name}`)}`}>Email the Travel Trade Team <Arrow diagonal /></a><p>Confidential tariffs and current terms are handled directly with approved partners.</p></section>}
        {pageKey === 'experiences' && <section className="content-width experience-detail-list"><p className="experience-note">Night-drive availability, departure arrangements and charges depend on current park rules and advance arrangements. Wildlife sightings are never guaranteed.</p>{experiences.map(([title, text], index) => { const href = storyPathByTitle[title]; return <article key={title}><span className="experience-index">{String(index + 1).padStart(2, '0')} · Experience</span><h2>{title}</h2><p>{text}</p><a className="underlined-link" href={href ?? `/contact?experience=${encodeURIComponent(title)}`}>{href ? 'Discover this experience' : 'Enquire about this experience'} <Arrow /></a></article>; })}</section>}
        <section className="closing-strip"><div className="content-width"><span className="eyebrow">Begin Your Journey</span><h2 className="serif-heading">{site.home.closingTitle}</h2><p>{site.home.closingText}</p><a className="button button--gold" href="/contact">Enquire Now <Arrow /></a></div></section>
      </main>
    </>
  );
}
export const routeMap = {
  '/': 'home', '/properties': 'properties', '/experiences': 'experiences', '/dining': 'dining', '/gallery': 'gallery',
  '/accommodation': 'accommodation',
  '/blog': 'blog', '/plan-your-trip': 'plan-your-trip', '/contact': 'contact',
  '/camp-information': 'camp-information', '/faqs': 'faqs', '/about': 'about',
  '/conservation': 'conservation', '/destinations': 'destinations', '/special-offers': 'offers', '/travel-trade': 'travel-trade',
};

export function resolvePage(pathname) {
  const normalizedPath = pathname.replace(/\/$/, '') || '/';
  const roomPage = site.accommodationPages?.[normalizedPath];
  const pageKey = routeMap[normalizedPath] ?? (roomPage ? 'accommodation-detail' : site.destinationPages?.[normalizedPath] ? 'destination' : site.storyPages?.[normalizedPath] ? 'story' : '404');
  const diningSection = site.pages['camp-information'].sections.find(([eyebrow, title]) => /dining/i.test(eyebrow + ' ' + title));
  const diningPage = diningSection ? { eyebrow: 'Dining', title: 'Dining at ' + site.name, lede: diningSection[2].split('\n')[0], sections: [diningSection] } : null;
  const page = normalizedPath === '/dining' ? diningPage : roomPage ?? site.destinationPages?.[normalizedPath] ?? site.storyPages?.[normalizedPath] ?? site.pages[pageKey];
  return { normalizedPath, pageKey, page };
}

export function App({ pathname = window.location.pathname } = {}) {
  const { normalizedPath, pageKey, page } = resolvePage(pathname);
  useEffect(() => {
    const title = pageKey === 'home' ? site.title : `${page?.title ?? 'Page not found'} | ${site.name}`;
    const description = page?.lede ?? site.description;
    const canonical = `${site.domain}${normalizedPath === '/' ? '/' : `${normalizedPath}/`}`;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
    document.documentElement.dataset.site = site.id;
  }, [page, pageKey]);
  useEffect(() => {
    document.addEventListener('click', trackContactLink);
    return () => document.removeEventListener('click', trackContactLink);
  }, []);
  return <><a className="skip-link" href="#main-content">Skip to content</a><span id="top" /><Header pathname={normalizedPath} />{pageKey === 'home' ? <HomePage /> : page ? <DetailsPage page={page} pageKey={pageKey} pathname={normalizedPath} /> : <main className="not-found content-width"><h1 className="serif-heading">Page not found</h1><a href="/">Return home <Arrow /></a></main>}<Footer /><a className="mobile-plan-cta" href={stayEnquiryPath}>Plan Your Stay <Arrow /></a></>;
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('root');
  if (root.hasChildNodes()) hydrateRoot(root, <App />);
  else createRoot(root).render(<App />);
}
