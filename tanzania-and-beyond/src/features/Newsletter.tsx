import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, Mail } from 'lucide-react';
import type { InterfaceCopy } from '../interface-copy';
import { api } from '../services';

export function Newsletter({ copy }: { copy: InterfaceCopy }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    const info = new FormData(event.currentTarget);
    try {
      await api<{ id: string }>('/api/leads', { kind: 'newsletter', email: info.get('email'), marketingConsent: true, website: info.get('website') });
      setStatus('success');
    } catch { setStatus('error'); }
  }
  return <div className="newsletter">
    <div><span className="eyebrow"><Mail size={15} />{copy.inspiration}</span><h2>{copy.newsletterTitle}</h2><p>{copy.newsletterDescription}</p></div>
    <form onSubmit={subscribe}>
      {status === 'success' ? <p className="newsletter-success" role="status"><Check size={19} />{copy.subscribed}</p> : <>
        <div className="newsletter-fields">
          <label className="sr-only" htmlFor="newsletter-email">{copy.email}</label>
          <input id="newsletter-email" name="email" type="email" required autoComplete="email" placeholder={copy.emailPlaceholder} maxLength={254} />
          <label className="bot-field" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          <button className="button button-rust" disabled={status === 'sending'}>{status === 'sending' ? copy.sending : copy.subscribe}</button>
        </div>
        <p className="fine-print">{copy.consentNewsletter}</p>
        {status === 'error' && <p className="form-error" role="alert">{copy.error}</p>}
      </>}
    </form>
  </div>;
}
