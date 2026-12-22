import { ResponsiveImage } from '../features/ResponsiveImage';
import { fleetGallery } from '../fleet-gallery';
import { isOwnerPreview } from '../build-mode';
import { CommunityEducation } from '../features/CommunityEducation';
import { TradeEnquiry } from '../features/TradeEnquiry';
import { launchCopy, televisionUrl } from '../launch-copy';
import { aboutUpdate } from '../about-update';
import {
  brandSections,
  businessContact,
  businessEmailHref,
  companyCopy,
  companyPeople,
  companyPhotos,
} from '../company-data';
import type { Language } from '../content';
import { founderBiography } from '../visual-guide-content';
import { reviewCopy } from '../review-copy';
import { stockPhoto } from '../stock-media';
import { MembershipLogos } from '../features/MembershipLogos';
import { ui } from '../interface-copy';

type CompanyPageProps = { language: Language };

function CompanyIntro({ id, eyebrow, title, description }: {
  id: string; eyebrow: string; title: string; description: string;
}) {
  return <header className="page-intro">
    <span className="eyebrow"><span />{eyebrow}</span>
    <h1 id={id}>{title}</h1>
    <p>{description}</p>
  </header>;
}

function CompanyPlanLink({ language }: CompanyPageProps) {
  return <a className="button button-green" href="/plan">{ui[language].planAction}</a>;
}

export function AboutPage({ language }: CompanyPageProps) {
  const { about: copy, responsible } = companyCopy[language];
  const brand = brandSections[language];
  const update = aboutUpdate[language];
  return <section className="company-page" aria-labelledby="about-page-title">
    <div className="page-backdrop about-backdrop">
      <ResponsiveImage className="page-backdrop-image" src="/media/serengeti-camp-aerial.webp" width="1350" height="760"
        alt={language === 'es' ? 'Vista aérea del campamento Land of Nature y el río en el Serengeti central' : 'Aerial view of Land of Nature Camp and the river in the Central Serengeti'}
        fetchPriority="high" />
      <div className="container">
        <CompanyIntro id="about-page-title" eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
      </div>
    </div>
    <div className="container about-content">
      <section className="page-panel company-section" aria-labelledby="about-introduction">
        <h2 id="about-introduction">{update.tagline}</h2>
        {update.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        <p>Our wider tourism portfolio also includes Land of Nature Camps &amp; Lodges, a hospitality brand welcoming guests from Tanzania &amp; Beyond and our valued travel industry partners.</p>
      </section>
      <section className="company-section" aria-labelledby="about-reasons">
        <h2 id="about-reasons">{update.title}</h2>
        <div className="company-equal-grid">
          {update.reasons.map(([title, description]) => <article className="page-panel" key={title}>
            <h3>{title}</h3><p>{description}</p>
          </article>)}
        </div>
      </section>
      <div className="company-equal-grid company-section company-principles">
        <section className="page-panel" aria-labelledby="about-mission-title">
          <h2 id="about-mission-title">{copy.mission.title}</h2>
          <p>{copy.mission.description}</p>
        </section>
        <section className="page-panel" aria-labelledby="about-vision-title">
          <h2 id="about-vision-title">{copy.vision.title}</h2>
          <p>{copy.vision.description}</p>
        </section>
      </div>
      <section className="page-panel company-section" aria-labelledby="about-values-title">
        <h2 id="about-values-title">{brand.values}</h2>
        <ul className="brand-values">{brand.valueList.map(value => <li key={value}>{value}</li>)}</ul>
      </section>
      <section className="company-section" aria-labelledby="about-team-title">
        <h2 id="about-team-title">{copy.team}</h2>
        <div className="company-equal-grid company-team-grid">
          <article className="page-panel company-team-card">
            {isOwnerPreview && <div className="company-team-portrait">
              <ResponsiveImage {...companyPhotos.founder} alt={copy.founderAlt} loading="lazy" />
            </div>}
            <div className="company-team-bio">
              <h3>{companyPeople.founder}</h3>
              <p><strong>{copy.founderRole}</strong></p>
              <p>{founderBiography}</p>
              <p>{launchCopy.television}</p><a className="text-button" href={televisionUrl} target="_blank" rel="noreferrer">{launchCopy.televisionLink}</a>
            </div>
          </article>
          <article className="page-panel company-team-card">
            <div className="company-team-portrait">
              <ResponsiveImage {...companyPhotos.operations} alt={copy.operationsAlt} loading="lazy" />
            </div>
            <div className="company-team-bio">
              <h3>{companyPeople.operations}</h3>
              <p><strong>{copy.operationsRole}</strong></p>
              <p>{copy.operationsBio}</p>
            </div>
          </article>
        </div>
      </section>
      <CommunityEducation />
      <section className="page-panel company-section" aria-labelledby="about-memberships-title">
        <h2 id="about-memberships-title">Recognised Industry Memberships &amp; Affiliations</h2>
        <MembershipLogos />
      </section>
      <section className="page-panel company-section" aria-labelledby="about-story-title">
        <h2 id="about-story-title">{copy.story.title}</h2>
        <p>{copy.story.description}</p>
        <p>{brand.positioning}</p>
        <div className="company-actions">
          <CompanyPlanLink language={language} />
          <a className="button button-outline" href="/fleet">{copy.fleetLink}</a>
        </div>
      </section>
    </div>
  </section>;
}

export function FleetPage({ language }: CompanyPageProps) {
  const copy = companyCopy[language].fleet;
  return <section className="container page-space company-page" aria-labelledby="fleet-page-title">
    <CompanyIntro id="fleet-page-title" eyebrow={copy.eyebrow} title={reviewCopy.fleet.title} description={reviewCopy.fleet.description} />
    <p className="fleet-introduction">{copy.description}</p>
    <ResponsiveImage className="company-photo company-photo-wide" {...companyPhotos.fleet} alt={copy.photoAlt} fetchPriority="high" />
    <section className="fleet-gallery-section company-section" aria-labelledby="fleet-gallery-title">
      <h2 id="fleet-gallery-title">{language === 'es' ? 'Conoce nuestra flota' : 'A closer look at our fleet'}</h2>
      <div className="fleet-photo-grid">{fleetGallery.slice(1).map(photo => <a key={photo.src} href={photo.full} target="_blank" rel="noreferrer" aria-label={photo.alt}>
        <ResponsiveImage src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" />
      </a>)}</div>
    </section>
    <section className="plan-page-layout company-section" aria-labelledby="fleet-features-title">
      <div className="page-panel">
        <h2 id="fleet-features-title">{copy.design}</h2>
        <dl className="company-contact-list">{copy.features.map(feature => <div key={feature.title}>
          <dt>{feature.title}</dt>
          <dd>{feature.description}</dd>
        </div>)}</dl>
        <div className="company-actions"><CompanyPlanLink language={language} /></div>
      </div>
      <ResponsiveImage className="company-photo company-photo-portrait" {...companyPhotos.fleetWildlife} alt={copy.wildlifeAlt} loading="lazy" />
    </section>
    <section className="page-panel company-section"><h2>{reviewCopy.fleet.tradeTitle}</h2><p>{reviewCopy.fleet.tradeDescription}</p><div className="company-actions"><a className="button button-green" href="/travel-advisors">{reviewCopy.fleet.tradeAction}</a></div></section>
  </section>;
}

export function ResponsiblePage({ language }: CompanyPageProps) {
  const copy = companyCopy[language].responsible;
  return <section className="container page-space company-page" aria-labelledby="responsible-page-title">
    <CompanyIntro id="responsible-page-title" eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
    <CommunityEducation />
    <div className="plan-page-layout company-section">
      <section className="page-panel" aria-labelledby="responsible-education-title">
        <h2 id="responsible-education-title">{copy.education.title}</h2>
        <p>{copy.education.description}</p>
      </section>
      <section className="page-panel" aria-labelledby="responsible-experiences-title">
        <h2 id="responsible-experiences-title">{copy.guest.title}</h2>
        <p>{copy.guest.description}</p>
        <div className="company-actions"><CompanyPlanLink language={language} /></div>
      </section>
    </div>
  </section>;
}

export function AdvisorsPage({ language }: CompanyPageProps) {
  const copy = companyCopy[language].advisors;
  return <section className="container page-space company-page" aria-labelledby="advisors-page-title">
    <CompanyIntro id="advisors-page-title" eyebrow={copy.eyebrow} title={reviewCopy.advisors.title} description={reviewCopy.advisors.description} />
    <p className="fleet-introduction">{reviewCopy.advisors.introduction}</p><a className="button button-outline" href="/trade-resources">Open the Trade Resource Centre</a>
    <ResponsiveImage className="company-photo company-photo-wide" {...companyPhotos.fleet} alt={companyCopy[language].fleet.photoAlt} loading="lazy" />
    <section className="page-panel company-section" aria-labelledby="trade-commitments-title"><h2 id="trade-commitments-title">{launchCopy.trade.title}</h2><p>{launchCopy.trade.introduction}</p><ul className="highlights">{launchCopy.trade.commitments.map(item => <li key={item}>{item}</li>)}</ul><p><strong>{launchCopy.trade.promise}</strong></p></section>
    <TradeEnquiry language={language} />
    <div className="plan-page-layout company-section">
      <section className="page-panel" aria-labelledby="advisors-partnership-title">
        <h2 id="advisors-partnership-title">{reviewCopy.advisors.servicesTitle}</h2>
        <p>{reviewCopy.advisors.partnership}</p>
        <ul className="highlights">{reviewCopy.advisors.services.map(topic => <li key={topic}>{topic}</li>)}</ul>
      </section>
      <section className="page-panel" aria-labelledby="advisors-contact-title">
        <h2 id="advisors-contact-title">{copy.contact.title}</h2>
        <p>{copy.contact.description}</p>
        <div className="company-actions trade-actions">{[reviewCopy.advisors.partner, reviewCopy.advisors.rates, reviewCopy.advisors.fam].map((title, index) => <a key={title} className={'button ' + (index === 0 ? 'button-green' : 'button-outline')} href={businessEmailHref + '?subject=' + encodeURIComponent(title)}>{title}</a>)}</div>
      </section>
    </div>
  </section>;
}

export function ContactPage({ language, whatsapp }: CompanyPageProps & { whatsapp?: string | null }) {
  const copy = companyCopy[language].contact;
  const brand = brandSections[language];
  return <section className="page-backdrop contact-backdrop company-page" aria-labelledby="contact-page-title">
    <ResponsiveImage className="page-backdrop-image" src={'/media/' + stockPhoto('mount-meru').file} width="1600" height="2400" style={{ objectPosition: stockPhoto('mount-meru').position }}
      alt={language === 'es' ? 'Monte Meru visto desde Arusha, Tanzania' : 'Mount Meru seen from Arusha, Tanzania'} fetchPriority="high" />
    <div className="container">
      <CompanyIntro id="contact-page-title" eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
    </div>
    <div className="container plan-page-layout company-section">
      <section className="page-panel" aria-labelledby="contact-office-title">
        <h2 id="contact-office-title">{copy.office}</h2>
        <p>{businessContact.legalName}</p>
        <dl className="company-contact-list">
          <div>
            <dt>{copy.address}</dt>
            <dd><address>{businessContact.address}</address></dd>
          </div>
          <div>
            <dt>{copy.email}</dt>
            <dd><a href={businessEmailHref}>{businessContact.email}</a></dd>
          </div>
          <div>
            <dt>{brand.website}</dt>
            <dd>{businessContact.website}</dd>
          </div>
          <div>
            <dt>{brand.destinations}</dt>
            <dd>{brand.destinationList}</dd>
          </div>
          <div>
            <dt>{copy.phone}</dt>
            {businessContact.phones.map(phone => <dd key={phone.href}><a href={phone.href}>{phone.label}</a></dd>)}
          </div>
        </dl>
        {whatsapp && <div className="company-actions">
          <a className="button button-outline" href={whatsapp} target="_blank" rel="noreferrer">
            {language === 'es' ? 'Escríbenos por WhatsApp' : 'Message us on WhatsApp'}
          </a>
        </div>}
      </section>
      <section className="page-panel" aria-labelledby="contact-planning-title">
        <h2 id="contact-planning-title">{copy.sendDetails.title}</h2>
        <p>{copy.sendDetails.description}</p>
        <div className="company-actions"><CompanyPlanLink language={language} /></div>
      </section>
    </div>
  </section>;
}
