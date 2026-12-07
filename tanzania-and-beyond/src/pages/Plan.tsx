import { siteCopy } from '../content';
import type { Language } from '../content';
import { ui } from '../interface-copy';
import type { Configuration } from '../services';
import { Deposit } from '../features/Payments';
import { TripPlanner } from '../features/TripPlanner';
import type { readTripPreferences } from '../features/trip-preferences';

export function PlanPage({ language, preferences, safari, destination, interest, paymentOptions, onSuccess }: {
  language: Language; preferences: ReturnType<typeof readTripPreferences>; safari?: string;
  destination?: string; interest?: string;
  paymentOptions?: Configuration['payments']; onSuccess: (id: string) => void;
}) {
  const copy = ui[language];
  return <section className="container page-space" aria-labelledby="plan-page-title">
    <div className="page-intro"><span className="eyebrow"><span />{copy.planEyebrow}</span><h1 id="plan-page-title">{copy.planTitle}</h1><p>{copy.planDescription}</p></div>
    <div className={paymentOptions?.enabled ? "plan-page-layout" : "plan-page-layout plan-page-enquiry-only"}>
      <section className="page-panel" aria-label={copy.planAction}>
        <TripPlanner copy={copy} language={language} initialMonth={preferences.month} initialTravelers={preferences.travelers}
          initialTrip={safari} initialDestination={destination} initialInterest={interest} onSuccess={onSuccess} />
      </section>
      {paymentOptions?.enabled && <aside className="page-panel booking-panel" id="booking" aria-label={copy.depositTitle}>
        <Deposit copy={copy} options={paymentOptions} />
        <a className="text-button" href="/safaris">{siteCopy[language].hero.explore}</a>
      </aside>}
    </div>
  </section>;
}
