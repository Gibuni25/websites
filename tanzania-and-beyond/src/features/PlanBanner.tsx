import { Binoculars, CreditCard } from 'lucide-react';
import type { InterfaceCopy } from '../interface-copy';

export function PlanBanner({ copy, planHref = '/plan' }: { copy: InterfaceCopy; planHref?: string }) {
  return <section className="plan-section" id="plan" aria-labelledby="plan-banner-title">
    <div className="container plan-layout">
      <div><span className="eyebrow"><span />{copy.planEyebrow}</span><h2 id="plan-banner-title">Your African Journey Begins Here.</h2><p>Let us create something extraordinary for you.</p></div>
      <div className="plan-buttons" id="booking">
        <a className="button button-rust" href={planHref}><Binoculars size={19} />{copy.planAction}</a>
      </div>
    </div>
  </section>;
}
