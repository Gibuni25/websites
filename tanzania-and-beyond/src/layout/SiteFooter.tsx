import { businessContact, businessEmailHref } from '../company-data';
import { siteCopy } from '../content';
import type { Language } from '../content';
import { discoverCopy } from '../discover-data';
import { Brand } from './SiteHeader';
import { MediaCredits } from '../features/MediaCredits';
import { reviewCopy } from '../review-copy';

export function SiteFooter({ language, onPrivacy, onPreferences }: {
  language: Language; onPrivacy: () => void; onPreferences: () => void;
}) {
  const { nav, footer } = siteCopy[language];
  const words = discoverCopy[language];
  return <footer className="site-footer">
    <div className="container footer-row company-footer">
      <div><Brand /><p>{reviewCopy.tagline}</p><p>{reviewCopy.footer}</p></div>
      <nav className="footer-links" aria-label={footer.explore}>
        <a href="/">{nav.home}</a>
        <a href="/safaris">{nav.safaris}</a><a href="/destinations">{words.destinations}</a><a href="/stays">{words.stays}</a>
        <a href="/activities">{words.activities}</a><a href="/travel-info">{words.travel}</a><a href="/reviews">{nav.reviews}</a>
      </nav>
      <nav className="footer-links" aria-label={words.about}>
        <a href="/safari-guides">Meet Our Safari Guides</a><a href="/journal">Safari Journal</a><a href="/trade-resources">Trade Resources</a><a href="/about">{words.about}</a><a href="/fleet">{words.fleet}</a><a href="/responsible-travel">{words.responsible}</a>
        <a href="/travel-advisors">{words.advisors}</a><a href="/contact">{words.contact}</a>
      </nav>
      <address className="footer-contact">
        <a href={businessEmailHref}>{businessContact.email}</a>
        <p>{businessContact.address}</p>
        {businessContact.phones.map(phone => <a key={phone.href} href={phone.href}>{phone.label}</a>)}
      </address>
    </div>
    <div className="container footer-bottom">
      <span>© {new Date().getFullYear()} Tanzania &amp; Beyond</span>
      <div className="footer-links"><button onClick={onPrivacy}>{footer.privacy}</button><button onClick={onPreferences}>{footer.preferences}</button><a href={language === 'es' ? '/credits-es.html' : '/credits.html'}>{language === 'es' ? 'Créditos' : 'Credits'}</a></div>
    </div>
    <MediaCredits language={language} />
  </footer>;
}
