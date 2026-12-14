import type { ComponentProps } from 'react';
import { brandSections, companyCopy, companyPhotos } from '../company-data';
import { siteCopy } from '../content';
import type { Language } from '../content';
import { discoverCopy } from '../discover-data';
import { Hero } from '../features/Hero';
import { MembershipLogos } from '../features/MembershipLogos';
import { PlanBanner } from '../features/PlanBanner';
import { QuickPlanner } from '../features/QuickPlanner';
import { SceneryRibbon } from '../features/SceneryRibbon';
import { ui } from '../interface-copy';
import { ExplorePreview } from './Discover';
import { SafariPackages } from './Safaris';
import { StayPreview } from './Stays';
import { aboutUpdate } from '../about-update';
import { reviewCopy } from '../review-copy';
import { stockPhoto } from '../stock-media';
import { launchCopy } from '../launch-copy';
import { ReviewsPage } from './Reviews';
import type { Configuration } from '../services';

export function HomePage({ language, safariOptions, onFilm, onEnquiry, whatsapp, reviewOptions }: {
  whatsapp?: string | null;
  reviewOptions?: Configuration['reviews'];
  language: Language; safariOptions: ComponentProps<typeof SafariPackages>; onFilm: () => void; onEnquiry: (id: string) => void;
}) {
  const company = companyCopy[language];
  const words = discoverCopy[language];
  const brand = brandSections[language];
  return <>
    <div className="home-hero-feature">
      <Hero language={language} onFilm={onFilm} />
      <div className="container quick-planner-position"><QuickPlanner language={language} onSuccess={onEnquiry} whatsapp={whatsapp} /></div>
    </div>
    <section className="credibility-strip" aria-label={reviewCopy.tagline}><div className="container credibility-grid">{reviewCopy.credibility.map(item => <div key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div></section>
    <SafariPackages {...safariOptions} />
    <section className="container home-ape-highlight" aria-labelledby="home-ape-title">
      <div className="home-ape-photo"><img src={'/media/' + stockPhoto('bwindi-gorilla').file} width="1600" height="1517" alt={stockPhoto('bwindi-gorilla').alt.en} loading="lazy" /></div>
      <div><span className="eyebrow">Uganda</span><h2 id="home-ape-title">{reviewCopy.safaris.uganda}</h2>
        <p>{language === 'es' ? 'Gorilas en Bwindi y chimpancés en Kibale. Personaliza tu aventura en el bosque con nuestro equipo.' : 'Gorillas in Bwindi and chimpanzees in Kibale. Shape your own forest adventure with our team, with permits and arrangements confirmed before booking.'}</p>
        <a className="button button-outline" href="/safaris/uganda-primates">{reviewCopy.safaris.ugandaAction}</a>
      </div>
    </section>
    <section className="container page-space summit-shore" aria-labelledby="summit-shore-title">
      <div className="page-intro"><h2 id="summit-shore-title">{launchCopy.home.title}</h2></div>
      <div className="summit-shore-grid">{[
        { id: 'kilimanjaro-clear', title: launchCopy.home.mountain, description: launchCopy.home.mountainText, action: launchCopy.home.mountainAction, href: '/plan?destination=kilimanjaro' },
        { id: 'zanzibar-coast', title: launchCopy.home.beach, description: launchCopy.home.beachText, action: launchCopy.home.beachAction, href: '/destinations/zanzibar' },
      ].map(item => <article className="page-panel summit-shore-card" key={item.id}>
        <a href={item.href}><img src={'/media/' + stockPhoto(item.id).file} alt={stockPhoto(item.id).alt.en} width="1600" height="1067" loading="lazy" /></a>
        <div><h3>{item.title}</h3><p>{item.description}</p><a className="button button-green" href={item.href}>{item.action}</a></div>
      </article>)}</div>
    </section>
    <ExplorePreview language={language} />
    <SceneryRibbon language={language} />
    <section className="container page-space home-company" aria-labelledby="home-company-title">
      <div className="page-intro">
        <div className="home-company-copy">
          <span className="eyebrow"><span />{company.about.eyebrow}</span>
          <h2 id="home-company-title">{brand.why}</h2>
          <p>{brand.whyCopy}</p>
          <div className="detail-actions"><a className="button button-green" href="/about">{words.about}</a>
            <a className="text-button" href="/fleet">{words.fleet}</a></div>
        </div>
      </div>
      <div className="brand-pillars">
        {aboutUpdate[language].reasons.map(([title, description], index) => <article className="page-panel reason-photo-card" key={title}>
          <img src={['/media/guest-guided-walk-1600.webp', '/media/guest-cultural-visit-1600.webp', companyPhotos.fleet.src, '/media/safari-tent-interior.webp', '/media/guest-family-wildlife-1600.webp', '/media/guest-coffee-roasting-1600.webp'][index]} alt={title} width="800" height="450" loading="lazy" />
          <div><h3>{title}</h3><p>{description}</p></div>
        </article>)}
      </div>
    </section>
    <StayPreview language={language} />
    <ReviewsPage language={language} options={reviewOptions} embedded />
    <section className="container page-space home-responsible">
      <div className="page-intro"><h2>{company.responsible.title}</h2><p>{company.responsible.description}</p>
        <a href="/responsible-travel" className="button button-outline">{words.responsible}</a></div>
    </section>
    <section className="container home-memberships" aria-labelledby="home-memberships-title">
      <div className="page-panel">
        <h2 id="home-memberships-title">{brand.memberships}</h2>
        <MembershipLogos />
        <a className="text-button" href="/reviews">{siteCopy[language].nav.reviews}</a>
      </div>
    </section>
    <PlanBanner copy={ui[language]} />
  </>;
}
