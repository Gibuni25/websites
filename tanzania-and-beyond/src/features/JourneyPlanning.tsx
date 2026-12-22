import type { SignatureJourney } from '../journeys';
import { destinations } from '../discover-data';
import { countryGuides } from '../brief-guides';
import { signatureDocument } from '../signature-document';

// Approximate park/transfer hub coordinates; connectors are schematic, never navigation directions.
const coordinates: Record<string,[number,number]> = {
 'arusha-national-park':[36.83,-3.23], arusha:[36.68,-3.37], tarangire:[36.0,-3.83], ngorongoro:[35.58,-3.2], serengeti:[34.83,-2.33], kilimanjaro:[37.36,-3.07], zanzibar:[39.2,-6.16], samburu:[37.53,0.57], 'ol-pejeta':[36.96,-0.01], amboseli:[37.26,-2.65], 'maasai-mara':[35.15,-1.5], kigali:[30.06,-1.94], volcanoes:[29.5,-1.5], bwindi:[29.72,-1.05], kibale:[30.35,0.49], nairobi:[36.82,-1.29],
};
const routes: Record<string,string[]> = {
 'tanzania-classic':['arusha','arusha-national-park','tarangire','ngorongoro','serengeti','arusha'],
 'kenya-tanzania':['nairobi','samburu','ol-pejeta','amboseli','arusha','tarangire','ngorongoro','serengeti','arusha'],
 'rwanda-tanzania':['kigali','volcanoes','kigali','arusha','arusha-national-park','tarangire','ngorongoro','serengeti','arusha'],
};
export function JourneyPlanning({journey}: {journey: SignatureJourney}) {
 const signature = signatureDocument[journey.id as keyof typeof signatureDocument];
 const route = routes[journey.id] || journey.destinations;
 const ids = [...new Set(route)].filter(id=>coordinates[id]);
 const points = ids.map(id=>coordinates[id]);
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const minX=Math.min(...xs)-0.5,maxX=Math.max(...xs)+0.5,minY=Math.min(...ys)-0.5,maxY=Math.max(...ys)+0.5;
 const project=(id:string)=>{const [x,y]=coordinates[id];return [50+(x-minX)/(maxX-minX)*620,330-(y-minY)/(maxY-minY)*290];};
 const names=(id:string)=>destinations.find(item=>item.id===id)?.name.en || (id==='arusha'?'Arusha':'Nairobi');
 const country = destinations.find(item=>item.id===journey.destinations[0])?.country || 'tanzania';
 return <section className="journey-planning-details" aria-labelledby="journey-planning-title"><h2 id="journey-planning-title">Your journey at a glance</h2><div className="company-equal-grid"><section className="page-panel"><h3>{signature?'Suggested route map':'Suggested destination highlights'}</h3><svg className="route-map" viewBox="0 0 720 380" role="img" aria-label={(signature?'Schematic route through ':'Suggested highlights: ')+ids.map(names).join(', ')}><title>{journey.name.en}</title>{signature && <path d={route.filter(id=>coordinates[id]).map((id,index)=>(index?'L':'M')+project(id).join(',')).join(' ')} strokeDasharray="7 5" />}{ids.map((id,index)=>{const [x,y]=project(id);return <g key={id}><circle cx={x} cy={y} r="13" /><text x={x} y={y+4} textAnchor="middle" style={{fill:'#fff',fontSize:11}}>{index+1}</text></g>;})}<text x="20" y="365">N ↑ · Approximate locations · Not for navigation</text></svg><ol>{ids.map(id=><li key={id}>{names(id)}</li>)}</ol><p className="fine-print">{signature?'Connections show the suggested travel sequence, including road and flight sectors; they do not represent exact roads or distances.':'Markers show places to consider, not a confirmed route or fixed daily programme.'}</p></section><section className="page-panel"><h3>Timing & transport</h3><p>{countryGuides[country].season}</p><p>{signature?'The day-by-day programme describes the suggested transfers and flights. Final routing, vehicle allocation, flight times and luggage limits are confirmed for your travel dates.':'We agree the route, transfers and any flights around your interests and available time. The suggested duration is a starting point, with a full day-by-day proposal prepared for you.'}</p><a href="/travel-info">Travel preparation & official requirements</a></section></div><div className="company-equal-grid"><section className="page-panel"><h3>Accommodation & meals</h3><p>Camps, lodges and hotels are selected around your route, comfort preferences and budget. The personalised proposal names the available properties, room types, nights and meals included each day.</p><a href="/stays">Explore accommodation styles</a></section><section className="page-panel"><h3>Inclusions & optional arrangements</h3><p>Your written quotation confirms guiding, transport, accommodation, meals, park fees and any permits included. International flights, visas, insurance, gratuities and optional activities are included only when expressly listed. Review all inclusions, exclusions and booking terms with our team before confirming.</p></section></div><div className="detail-actions"><a className="button button-outline" href={'/downloads/journey-'+journey.id+'.pdf'} download>Download this journey (PDF)</a><a className="button button-green" href={'/plan?safari='+journey.id}>Customise this journey</a></div></section>;
}
