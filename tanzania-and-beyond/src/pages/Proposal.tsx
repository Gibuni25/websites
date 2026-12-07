import { useEffect, useState } from 'react';
import { businessEmailHref } from '../company-data';
import type { Language } from '../content';
import { Deposit } from '../features/Payments';
import { ui } from '../interface-copy';
import type { SharedProposal } from '../operations';
import { api, formatMoney } from '../services';
import type { Configuration } from '../services';

const labels = {
  en: { heading: 'Your safari proposal', loading: 'Opening your proposal…',
    unavailable: 'This proposal link is unavailable. Ask our team for an updated link.',
    expires: 'Proposal valid through', amount: 'Deposit', contact: 'Contact the reservations team' },
  es: { heading: 'Tu propuesta de safari', loading: 'Abriendo tu propuesta…',
    unavailable: 'Este enlace de propuesta no está disponible. Pide a nuestro equipo un enlace actualizado.',
    expires: 'Propuesta válida hasta', amount: 'Depósito', contact: 'Contactar con el equipo de reservas' },
};

export function ProposalPage({ language, locale, payments }: { language: Language; locale?: string; payments?: Configuration['payments'] }) {
  const copy = labels[language];
  const [proposal, setProposal] = useState<SharedProposal | null>();
  useEffect(() => {
    let current = true;
    let version = 0;
    const load = () => {
      const request = ++version;
      setProposal(undefined);
      api<SharedProposal>('/api/proposals/view', { token: location.hash.slice(1) })
        .then(value => { if (current && request === version) setProposal(value); })
        .catch(() => { if (current && request === version) setProposal(null); });
    };
    load();
    window.addEventListener('hashchange', load);
    return () => { current = false; window.removeEventListener('hashchange', load); };
  }, []);
  return <article className="container page-space proposal-page" aria-labelledby="proposal-title">
    <header className="page-intro">
      <a href="/" className="text-button">Tanzania &amp; Beyond</a>
      <h1 id="proposal-title" data-no-translate={proposal ? true : undefined}>{proposal?.title ?? copy.heading}</h1>
      {proposal && <p>{copy.expires} {new Intl.DateTimeFormat(locale ?? (language === 'es' ? 'es-ES' : 'en-GB'), {
        dateStyle: 'long', timeStyle: 'short', timeZone: 'Africa/Dar_es_Salaam',
      }).format(proposal.expiresAt * 1000)} (EAT)</p>}
    </header>
    <section className="page-panel">
      {proposal === undefined ? <p role="status">{copy.loading}</p>
        : proposal === null ? <p role="alert">{copy.unavailable}</p>
        : <p className="operations-copy" data-no-translate>{proposal.itinerary}</p>}
    </section>
    {proposal?.deposit && <section className="page-panel proposal-deposit">
      <p><strong>{copy.amount} · {formatMoney(proposal.deposit.amountMinor / 100, proposal.deposit.currency, language)} {proposal.deposit.currency}</strong></p>
      {proposal.deposit.canPay && payments?.enabled && <Deposit copy={ui[language]} options={payments} reference={proposal.deposit.reference} />}
    </section>}
    <a className="button button-outline" href={businessEmailHref}>{copy.contact}</a>
  </article>;
}
