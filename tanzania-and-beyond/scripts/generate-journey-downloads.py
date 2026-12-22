import json,html,sys
from pathlib import Path
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,KeepTogether
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
r=Path.cwd();out=r/'public/downloads';out.mkdir(exist_ok=True)
data=json.load(sys.stdin);styles=getSampleStyleSheet()
for key in ['Title','Heading1','Heading2']:styles[key].textColor=colors.HexColor('#343b2c')
styles['BodyText'].leading=16
# ASCII punctuation fallback keeps bundled PDFs readable without external font dependencies.
def clean(t):return html.escape(t.translate(str.maketrans({'’':"'",'‘':"'",'–':'-','—':'-','&':'&','→':' / ','…':'...'})))
def p(text,style='BodyText'):return Paragraph(clean(text),styles[style])
def pdf(file,items):
 def foot(c,d):
  c.setFont('Helvetica',8);c.setFillColor(colors.HexColor('#50544a'));c.drawString(40,25,'Tanzania & Beyond | Customisable journey inspiration | Page '+str(d.page))
 SimpleDocTemplate(str(out/file),leftMargin=44,rightMargin=44,topMargin=40,bottomMargin=45,title=file.replace('-',' '),author='Tanzania & Beyond').build(items,onFirstPage=foot,onLaterPages=foot)
for j in data['journeys']:
 sig=data['signatureDocument'].get(j['id']);items=[p('Tanzania & Beyond','Title'),p(j['name']['en'],'Heading1'),p((sig['duration'] if sig else j['days']+' suggested days')+' | Private, tailor-made journey'),Spacer(1,14),p(j['idea']['en'])]
 if sig:
  items += [p('Journey overview','Heading2')]+[p(t) for t in sig['overview']]+[p('Suggested route','Heading2'),p(sig['route']),p('Your day-by-day journey','Heading2')]
  for day in sig['days']:items += [p(day['title'],'Heading2')]+[p(t) for t in day['paragraphs']]
 else:items += [p('Suggested highlights','Heading2'),p(', '.join(x.replace('-',' ').title() for x in j['destinations'])),p('This is a journey concept, not a fixed departure. Our team prepares your day-by-day route, nights and arrangements around your dates and interests.')]
 items += [p('Accommodation, meals & transport','Heading2'),p('Your personalised proposal confirms named properties, room types, nights, meals, guiding, transfers and any flights. Accommodation across East Africa is selected for your comfort preferences, route and budget.'),p('Inclusions, exclusions & permits','Heading2'),p('The written quotation confirms included services, park fees and permits. International flights, visas, insurance, gratuities and optional activities are included only when expressly listed. Permit availability, operating rules and flight connections must be confirmed before booking. Wildlife sightings and river crossings cannot be guaranteed.'),p('Make this journey yours','Heading2'),p('Every trip can be customised. Contact info@tanzaniaandbeyond.com or use the planning form on our website. This document is planning inspiration, not a booking confirmation or a fixed-price offer.')]
 pdf('journey-'+j['id']+'.pdf',items)
pdf('tanzania-beyond-company-profile.pdf',[p('Tanzania & Beyond','Title'),p('Your locally owned East African DMC partner','Heading1'),p('Tanzania & Beyond is a trading name of Carnivores Safaris Ltd, based in Arusha, Tanzania. Founder Lucas John Mhina brings more than 25 years of safari guiding experience.'),p('Four countries. Personal journeys.','Heading2'),p('Tailor-made journeys across Tanzania, Kenya, Rwanda and Uganda, including private wildlife safaris, family travel, primate encounters, Kilimanjaro and Indian Ocean extensions.'),p('People, fleet & accommodation','Heading2'),p('Our professional local guides and company-owned safari fleet support personalised travel. Accommodation is selected from camps, lodges and hotels around each route, preference and budget. Our affiliated Land of Nature Camp and Tarangire Nature Camp are part of that wider choice.'),p('Travel trade partnerships','Heading2'),p('Enquire about FIT and group journeys, ground handling, guiding, vehicles, co-branding and confidential rates. Guide availability, specifications, terms and operational support are confirmed for each programme.'),p('Contact','Heading2'),p('Use the Travel Advisors page to send your requirements. Confidential tariffs and operational materials are shared directly with verified partners.')])
print('Created 10 journey PDFs and company profile')
