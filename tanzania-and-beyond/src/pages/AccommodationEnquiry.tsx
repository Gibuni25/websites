import { useState } from 'react';
import type { FormEvent } from 'react';
import { camps } from '../camps';
import { api } from '../services';

export function AccommodationEnquiry({ stay }: { stay?: string | null }) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const fields = new FormData(form);
    setBusy(true); setStatus('');
    try {
      const result = await api<{ id: string }>('/api/leads', {
        kind: 'accommodation', name: fields.get('name'), email: fields.get('email'), phone: fields.get('phone'),
        packageId: fields.get('stay'), travelDate: fields.get('date'), travelers: fields.get('travelers'),
        message: fields.get('message'), website: fields.get('website'),
      });
      setStatus('Thank you. Your accommodation enquiry has been received. Reference: ' + result.id); form.reset();
    } catch { setStatus('We could not send your enquiry. Please try again or email info@tanzaniaandbeyond.com.'); }
    finally { setBusy(false); }
  }
  return <article className="container page-space accommodation-enquiry"><span className="eyebrow">Land of Nature Camps &amp; Lodges</span><h1>Enquire about accommodation</h1><p>This form is for a camp stay. For a complete safari, <a href="/plan">plan your safari here</a>. Availability and rates are confirmed by our reservations team.</p>
    <form className="page-panel enquiry-fields" onSubmit={submit}>
      <label>Your name<input name="name" required maxLength={120} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label>Phone / WhatsApp (optional)<input name="phone" type="tel" maxLength={40} autoComplete="tel" /></label>
      <label>Camp<select name="stay" defaultValue={camps.some(camp => camp.id === stay) ? stay! : ''} required><option value="">Choose a camp</option>{camps.map(camp => <option key={camp.id} value={camp.id}>{camp.name}</option>)}</select></label>
      <label>Arrival date<input name="date" type="date" required /></label>
      <label>Number of guests<input name="travelers" type="number" min="1" max="99" required /></label>
      <label className="field-wide">Your requirements<textarea name="message" required maxLength={2800} rows={5} placeholder="Number of nights, rooms, children’s ages and any requirements" /></label>
      <label hidden aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <p className="field-wide">Your details are used to respond to this enquiry. This is an enquiry, not a confirmed reservation.</p>
      <button className="button button-green" disabled={busy}>{busy ? 'Sending…' : 'Send accommodation enquiry'}</button>
      <p className="field-wide" role="status">{status}</p>
    </form>
  </article>;
}
