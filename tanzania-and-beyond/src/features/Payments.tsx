import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { Language } from '../content';
import type { InterfaceCopy } from '../interface-copy';
import { api, configureMeasurement, formatMoney, getPreference, reportConversion } from '../services';
import type { Configuration, Payment } from '../services';

export function Deposit({ copy, options, reference }: { copy: InterfaceCopy; options?: Configuration['payments']; reference?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle');
  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('sending');
    const data = new FormData(event.currentTarget);
    try {
      const response = await api<{ checkoutUrl: string | null; status: string; id: string }>('/api/payments/start', {
        bookingReference: data.get('reference'), email: data.get('email'),
      });
      if (response.checkoutUrl) location.assign(response.checkoutUrl);
      else if (response.status === 'paid') location.assign('/plan?payment=' + encodeURIComponent(response.id));
      else setState('error');
    } catch { setState('error'); }
  }
  return <><span className="eyebrow"><ShieldCheck size={16} />{copy.paymentTitle}</span><h2>{copy.depositTitle}</h2>
    {options?.enabled ? <><p>{copy.depositDescription}</p>
      {options.mode === 'sandbox' && <p className="fine-print">{copy.sandbox}</p>}
      <form className="form-grid" onSubmit={pay}>
        <label>{copy.bookingReference}<input name="reference" defaultValue={reference} readOnly={Boolean(reference)} required maxLength={80} /></label>
        <label>{copy.email}<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        {state === 'error' && <p className="form-error wide" role="alert">{copy.error}</p>}
        <button className="button button-green wide" disabled={state === 'sending'}>{state === 'sending' ? copy.sending : copy.pay}</button>
      </form></> : <p>{copy.unavailable}</p>}
  </>;
}

export function PaymentStatus({ copy, language, config, paymentId }: { copy: InterfaceCopy; language: Language; config?: Configuration; paymentId: string }) {
  const [payment, setPayment] = useState<Payment>();
  const [state, setState] = useState<'loading' | 'resolved' | 'error'>('loading');
  async function update() {
    setState('loading');
    try {
      setPayment(await api<Payment>('/api/payments/status?id=' + encodeURIComponent(paymentId)));
      setState('resolved');
    } catch { setState('error'); }
  }
  useEffect(() => { void update(); }, []);
  const completed = payment?.status === 'completed' || payment?.status === 'paid';
  const failed = ['failed', 'reversed', 'cancelled', 'invalid'].includes(payment?.status ?? '');
  useEffect(() => {
    if (payment && completed && payment.mode === 'live') {
      configureMeasurement(config?.ads, getPreference('measurement') === 'yes');
      reportConversion(config?.ads, 'purchase', payment.id, payment);
    }
  }, [completed, config, payment]);
  return <><h2>{copy.paymentTitle}</h2><div role="status">
    {state === 'loading' ? <p>{copy.paymentBusy}</p> : state === 'error' ? <p>{copy.paymentMissing}</p> :
      <><p>{completed ? copy.paymentComplete : failed ? copy.paymentFailed : payment?.status === 'needs_review' ? copy.paymentReview : copy.paymentPending}</p>
        {payment && <p><strong>{formatMoney(payment.amount, payment.currency, language)} {payment.currency}</strong>{payment.mode === 'sandbox' && ' · ' + copy.sandbox}</p>}</>}
    </div>{!completed && <button className="button button-green" onClick={update} disabled={state === 'loading'}>{copy.refresh}</button>}</>;
}
