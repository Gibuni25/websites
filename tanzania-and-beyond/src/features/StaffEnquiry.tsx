import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { leadStatuses, settlementCurrencies, whatsappUrl } from '../operations';
import type { LeadStatus, StaffLead, StaffProposal } from '../operations';
import { staffError, staffRequest } from './staff-api';

const statusLabels: Record<LeadStatus, string> = {
  new: 'New', contacted: 'Contacted', proposal_sent: 'Proposal shared', booked: 'Booked', closed: 'Closed',
};

export function StaffEnquiry({ lead, token, onUpdate }: { lead: StaffLead; token: string; onUpdate: (lead: StaffLead) => void }) {
  const [proposals, setProposals] = useState<StaffProposal[]>([]);
  const [shareLink, setShareLink] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const whatsapp = whatsappUrl(lead.phone);

  function refreshProposals() {
    return staffRequest<{ proposals: StaffProposal[] }>('proposals?lead=' + encodeURIComponent(lead.id), token)
      .then(result => setProposals(result.proposals));
  }

  useEffect(() => {
    let current = true;
    staffRequest<{ proposals: StaffProposal[] }>('proposals?lead=' + encodeURIComponent(lead.id), token)
      .then(result => { if (current) setProposals(result.proposals); })
      .catch(reason => { if (current) setError(staffError(reason)); });
    return () => { current = false; };
  }, [lead.id, token]);

  async function perform(operation: () => Promise<void>) {
    setError('');
    setNotice('');
    setBusy(true);
    try { await operation(); }
    catch (reason) { setError(staffError(reason)); }
    finally { setBusy(false); }
  }

  function saveLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const status = data.get('status') as LeadStatus;
    const notes = String(data.get('notes') ?? '');
    void perform(async () => {
      await staffRequest('leads', token, { id: lead.id, status, notes });
      onUpdate({ ...lead, status, notes });
      setNotice('Enquiry updated.');
    });
  }

  function createProposal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const amount = data.get('amount');
    void perform(async () => {
      const result = await staffRequest<{ path: string }>('proposals', token, {
        inquiryId: lead.id, title: data.get('title'), itinerary: data.get('itinerary'),
        expiresInDays: Number(data.get('expires')), amountMinor: amount ? Math.round(Number(amount) * 100) : null,
        currency: data.get('currency'), mode: data.get('mode'),
      });
      setShareLink(new URL(result.path, location.origin).href);
      setNotice('Proposal created. Copy the link to share it with the traveler.');
      await refreshProposals();
    });
  }

  function revoke(id: string) {
    if (!window.confirm('Revoke this proposal link and prevent new deposits through it?')) return;
    void perform(async () => {
      await staffRequest('proposals', token, { id }, 'DELETE');
      setShareLink('');
      await refreshProposals();
      setNotice('Proposal link revoked.');
    });
  }

  return <div className="staff-workspace">
    <section className="page-panel" aria-labelledby="staff-lead-heading">
      <h2 id="staff-lead-heading">{lead.name}</h2>
      <p><a className="text-button" href={'mailto:' + encodeURIComponent(lead.email).replace('%40', '@')}>{lead.email}</a>{lead.phone && ' · ' + lead.phone}</p>
      {whatsapp && <a className="text-button" href={whatsapp} target="_blank" rel="noreferrer">Follow up on WhatsApp</a>}
      <dl className="staff-facts">
        <div><dt>Received</dt><dd>{lead.created_at} UTC</dd></div>
        <div><dt>Journey</dt><dd>{lead.package_id === 'travel-trade' ? 'Travel trade enquiry' : lead.package_id ?? 'Flexible'}</dd></div>
        <div><dt>Travel dates</dt><dd>{lead.travel_date ?? 'Flexible'}</dd></div>
        <div><dt>Travelers</dt><dd>{lead.travelers ?? 'To confirm'}</dd></div>
        <div><dt>Email receipt</dt><dd>{lead.receipt ?? 'No send recorded'}</dd></div>
        <div><dt>Team alert</dt><dd>{lead.alert ?? 'No send recorded'}</dd></div>
      </dl>
      {lead.message && <p className="operations-copy">{lead.message}</p>}
      <form className="form-grid" onSubmit={saveLead}>
        <label>Status<select name="status" defaultValue={lead.status}>
          {leadStatuses.map(value => <option key={value} value={value}>{statusLabels[value]}</option>)}
        </select></label>
        <label className="wide">Staff notes<textarea name="notes" defaultValue={lead.notes} maxLength={3000} rows={3} /></label>
        <button className="button button-green" disabled={busy}>Save enquiry</button>
      </form>
    </section>

    <section className="page-panel" aria-labelledby="staff-proposal-heading">
      <h2 id="staff-proposal-heading">Shareable proposal</h2>
      <form className="form-grid" onSubmit={createProposal}>
        <label className="wide">Title<input name="title" required maxLength={160} /></label>
        <label className="wide">Confirmed itinerary and inclusions<textarea name="itinerary" required maxLength={7000} rows={7} /></label>
        <label>Link expiry in days<input name="expires" type="number" min={1} max={60} defaultValue={14} required /></label>
        <label>Deposit, optional<input name="amount" type="number" min=".01" max="10000000" step=".01" /></label>
        <label>Deposit currency<select name="currency">{settlementCurrencies.map(code => <option key={code}>{code}</option>)}</select></label>
        <label>Checkout mode<select name="mode"><option value="sandbox">Sandbox</option><option value="live">Live</option></select></label>
        <button className="button button-green" disabled={busy}>Create proposal link</button>
      </form>
      {shareLink && <label className="staff-share">Copy this link now<input readOnly value={shareLink} onFocus={event => event.target.select()} /></label>}
      {proposals.length > 0 && <ul className="staff-list">{proposals.map(proposal => <li key={proposal.id}>
        <span>{proposal.title} · {proposal.revoked ? 'Revoked' : 'Expires ' + new Date(proposal.expires_at * 1000).toLocaleDateString()}</span>
        {!proposal.revoked && <button className="button button-outline" type="button" disabled={busy} onClick={() => revoke(proposal.id)}>Revoke</button>}
      </li>)}</ul>}
    </section>
    {notice && <p role="status">{notice}</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
  </div>;
}
