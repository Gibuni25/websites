import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Language } from '../content';
import { ui } from '../interface-copy';
import { launchCopy } from '../launch-copy';
import { api } from '../services';

export function TradeEnquiry({ language }: { language: Language }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [reference, setReference] = useState('');
  const words = launchCopy.trade;
  const copy = ui[language];
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    const data = new FormData(event.currentTarget);
    try {
      const result = await api<{ id: string }>('/api/leads', {
        kind: 'trade', language, name: data.get('name'), email: data.get('email'), phone: data.get('phone'),
        company: data.get('company'), country: data.get('country'), companyWebsite: data.get('companyWebsite'),
        tradeType: data.get('tradeType'), message: data.get('message'), website: data.get('website'),
      });
      setReference(result.id);
    } catch { setStatus('error'); }
  }
  return <section className="page-panel company-section" aria-labelledby="trade-enquiry-title" id="trade-enquiry">
    <h2 id="trade-enquiry-title">{words.titleForm}</h2>
    {reference ? <div role="status"><p>{copy.leadSuccess}</p><p>{copy.reference} <strong>{reference}</strong></p></div> : <form className="form-grid" onSubmit={submit}>
      <label>{copy.name}<input name="name" required autoComplete="name" maxLength={120} /></label>
      <label>{copy.email}<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
      <label>{words.company}<input name="company" required autoComplete="organization" maxLength={140} /></label>
      <label>{words.country}<input name="country" required autoComplete="country-name" maxLength={100} /></label>
      <label>{copy.phone}<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
      <label>{words.website}<input name="companyWebsite" type="url" placeholder="https://" maxLength={300} /></label>
      <label className="wide">{words.type}<select name="tradeType" defaultValue="partnership">
        <option value="partnership">{words.partnership}</option><option value="rates">{words.rates}</option>
        <option value="fam">{words.fam}</option><option value="group">{words.group}</option>
      </select></label>
      <label className="wide">{words.details}<textarea name="message" rows={5} required maxLength={2200} /></label>
      <label className="bot-field" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <details className="wide fine-print form-privacy"><summary>{copy.leadNote}</summary><p>{copy.privacyText}</p></details>
      {status === 'error' && <p className="form-error wide" role="alert">{copy.error}</p>}
      <button className="button button-green wide" disabled={status === 'sending'}>{status === 'sending' ? copy.sending : words.send}</button>
    </form>}
  </section>;
}
