import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { journeys } from '../journeys';
import type { ItineraryDetails, SeasonalRate } from '../operations';
import { staffError, staffRequest } from './staff-api';

const draft: ItineraryDetails = { planEn: '', planEs: '', rates: [], published: false, revision: 0 };

export function StaffItineraries({ token }: { token: string }) {
  const [journey, setJourney] = useState<string>(journeys[0].id);
  const [details, setDetails] = useState<ItineraryDetails>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    setDetails(undefined);
    setError('');
    setNotice('');
    staffRequest<{ details: ItineraryDetails | null }>('itinerary?journey=' + encodeURIComponent(journey), token)
      .then(result => { if (current) setDetails(result.details ?? draft); })
      .catch(reason => { if (current) setError(staffError(reason)); });
    return () => { current = false; };
  }, [journey, token]);

  function updateRate(index: number, change: Partial<SeasonalRate>) {
    setDetails(current => current && ({ ...current, rates: current.rates.map((rate, item) => item === index ? { ...rate, ...change } : rate) }));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!details) return;
    setError('');
    setNotice('');
    setBusy(true);
    const published = new FormData(event.currentTarget).get('published') === 'on';
    try {
      const result = await staffRequest<{ revision: number }>('itinerary?journey=' + encodeURIComponent(journey), token, { ...details, published });
      setDetails({ ...details, published, revision: result.revision });
      setNotice(published ? 'Itinerary and seasonal rates published.' : 'Draft saved. The website shows the sample journey.');
    } catch (reason) { setError(staffError(reason)); }
    finally { setBusy(false); }
  }

  return <section className="page-panel" aria-labelledby="staff-itinerary-heading">
    <h2 id="staff-itinerary-heading">Itineraries and seasonal prices</h2>
    <div className="form-grid"><label className="wide">Journey<select value={journey} disabled={busy}
      onChange={event => setJourney(event.target.value)}>{journeys.map(item => <option key={item.id} value={item.id}>{item.name.en}</option>)}</select></label></div>
    {details ? <form className="form-grid" onSubmit={save}>
      <label className="wide">Approved itinerary in English<textarea maxLength={4500} rows={6} value={details.planEn}
        disabled={busy} onChange={event => setDetails({ ...details, planEn: event.target.value })} /></label>
      <label className="wide">Approved itinerary in Spanish<textarea maxLength={4500} rows={6} value={details.planEs}
        disabled={busy} onChange={event => setDetails({ ...details, planEs: event.target.value })} /></label>
      {details.rates.map((rate, index) => <fieldset className="staff-rate wide" key={index}>
        <legend>Season {index + 1}</legend>
        <div className="form-grid">
          <label>Season in English<input required maxLength={100} value={rate.labelEn} disabled={busy}
            onChange={event => updateRate(index, { labelEn: event.target.value })} /></label>
          <label>Season in Spanish<input required maxLength={100} value={rate.labelEs} disabled={busy}
            onChange={event => updateRate(index, { labelEs: event.target.value })} /></label>
          <label>From USD per person<input type="number" min={1} max={100000} required value={rate.amountUsd || ''} disabled={busy}
            onChange={event => updateRate(index, { amountUsd: Number(event.target.value) })} /></label>
          <button type="button" className="button button-outline" disabled={busy}
            onClick={() => setDetails({ ...details, rates: details.rates.filter((_, item) => item !== index) })}>Remove season</button>
        </div>
      </fieldset>)}
      <button type="button" className="button button-outline" disabled={busy || details.rates.length >= 8}
        onClick={() => setDetails({ ...details, rates: [...details.rates, { labelEn: '', labelEs: '', amountUsd: 0 }] })}>Add seasonal price</button>
      <label className="check-label wide"><input type="checkbox" name="published" key={journey + details.revision}
        defaultChecked={details.published} disabled={busy} />Publish approved itinerary and retail rates</label>
      <button className="button button-green" disabled={busy}>Save journey</button>
    </form> : !error && <p role="status">Loading itinerary…</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p role="status">{notice}</p>}
  </section>;
}
