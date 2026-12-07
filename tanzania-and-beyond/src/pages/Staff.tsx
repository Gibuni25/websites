import { useState } from 'react';
import type { FormEvent } from 'react';
import { StaffEnquiry } from '../features/StaffEnquiry';
import { StaffItineraries } from '../features/StaffItineraries';
import { staffError, staffRequest } from '../features/staff-api';
import type { StaffLead } from '../operations';

type LeadPage = { leads: StaffLead[]; next: string | null };

export function StaffPage() {
  const [token, setToken] = useState('');
  const [page, setPage] = useState<LeadPage | null>(null);
  const [selected, setSelected] = useState('');
  const [tab, setTab] = useState<'enquiries' | 'itineraries'>('enquiries');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lead = page?.leads.find(item => item.id === selected);

  async function load(secret: string, before?: string) {
    setError('');
    setBusy(true);
    try {
      const result = await staffRequest<LeadPage>('leads' + (before ? '?before=' + encodeURIComponent(before) : ''), secret);
      setPage(result);
      setSelected('');
      setToken(secret);
    } catch (reason) { setError(staffError(reason)); }
    finally { setBusy(false); }
  }

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load(String(new FormData(event.currentTarget).get('access') ?? '').trim());
  }

  return <section className="container page-space staff-page" aria-labelledby="staff-title">
    <header className="page-intro"><a href="/" className="text-button">Tanzania &amp; Beyond</a><h1 id="staff-title">Staff dashboard</h1></header>
    {!token ? <section className="page-panel staff-login">
      <h2>Staff access</h2>
      <form className="form-grid" onSubmit={signIn}>
        <label className="wide">Staff access token<input name="access" type="password" autoComplete="off" minLength={32} maxLength={256} required /></label>
        <button className="button button-green" disabled={busy}>Open dashboard</button>
      </form>
    </section> : <>
      <div className="staff-tools">
        <button className="button button-outline" aria-pressed={tab === 'enquiries'} onClick={() => setTab('enquiries')}>Enquiries</button>
        <button className="button button-outline" aria-pressed={tab === 'itineraries'} onClick={() => setTab('itineraries')}>Itineraries</button>
        <button className="button button-outline" disabled={busy} onClick={() => {
          setToken(''); setPage(null); setSelected(''); setError(''); setTab('enquiries');
        }}>Sign out</button>
      </div>
      {tab === 'itineraries' ? <StaffItineraries token={token} /> : <div className="staff-layout">
        <section className="page-panel" aria-labelledby="staff-inbox-heading">
          <h2 id="staff-inbox-heading">Enquiry inbox</h2>
          <ul className="staff-list">{page?.leads.map(item => <li key={item.id}>
            <button className="text-button" type="button" aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>
              {item.name}<small>{item.status.replaceAll('_', ' ')} · {item.created_at.slice(0, 10)}</small>
            </button>
          </li>)}</ul>
          {page && page.leads.length === 0 && <p>No enquiries on this page.</p>}
          <div className="staff-tools">
            <button className="button button-outline" disabled={busy} onClick={() => void load(token)}>Latest</button>
            {page?.next && <button className="button button-outline" disabled={busy} onClick={() => void load(token, page.next!)}>Older</button>}
          </div>
        </section>
        {lead && <StaffEnquiry key={lead.id} token={token} lead={lead}
          onUpdate={next => setPage(current => current && ({ ...current, leads: current.leads.map(item => item.id === next.id ? next : item) }))} />}
      </div>}
    </>}
    {error && <p className="form-error" role="alert">{error}</p>}
  </section>;
}
