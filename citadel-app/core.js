/* The Citadel app: niches and sums. No page code here, so tests can run it.
   Each niche names the professional AI its records could help train. "sell" is off where records must never be sold. */
window.CITCORE = (() => {
'use strict';
const FEE = .15, NOTE = 5;
/* The Citadel is divided into niches, and each has its own value. These three are assumptions for the demonstration, not market prices:
   a buyer pays RATE for each point once a niche has FULL contributors, less before that, and POOL of it goes back to the contributors. */
const RATE = 5, FULL = 1000, POOL = .3;
const value = (pts, people) => pts * RATE * Math.min(1, Math.max(0, people) / FULL) * POOL;
/* id, group, name, CRTI device ('' = none), live reading [label, middle, swing, decimals, unit], what to add, the professional AI it could train, who might buy */
const NICHES = [
  ['eng', 'Professions', 'Engineering', 'Machine sensors, planned', ['Load', 62, 2, 0, '%'], 'Worked designs, test results and failure notes that you own', 'Design and checking assistants', 'Engineering software companies'],
  ['law', 'Professions', 'Law', '', null, 'Your own templates and explanations, never client files', 'Drafting and research assistants', 'Legal software companies'],
  ['med', 'Professions', 'Medicine and nursing', '', null, 'Your own teaching notes and questions, never patient details', 'Study and training tools for clinicians', 'Medical education companies'],
  ['money', 'Professions', 'Accounting and finance', '', null, 'Worked examples with invented figures', 'Bookkeeping and audit assistants', 'Finance software companies'],
  ['data', 'Professions', 'Data analysis and software', '', null, 'Cleaning tools, tests and tidy datasets', 'Every model that needs clean data', 'AI and data companies'],
  ['cyber', 'Professions', 'Cybersecurity', '', null, 'Defence checklists and practice cases, never real client systems', 'Assistants for security teams', 'Security software companies'],
  ['insure', 'Professions', 'Insurance and risk', '', null, 'Worked claim examples with invented people', 'Claim and risk assistants', 'Insurance technology companies'],
  ['estate', 'Professions', 'Property and architecture', 'Building sensors, planned', ['Indoor air', 21.2, .2, 1, ' °C'], 'Plans, surveys and building readings that you own', 'Building and planning assistants', 'Property technology companies'],
  ['navy', 'Water', 'Navy and working divers', '', null, 'Nothing leaves the team. Logs stay on your own equipment', '', ''],
  ['ship', 'Water', 'Shipping and boats', 'Boat sensors, planned', ['Engine', 82, 1, 0, ' °C'], 'Engine readings, repairs and routes you may share', 'Upkeep and planning tools for fleets', 'Marine technology companies'],
  ['aqua', 'Water', 'Aquaculture and fish farms', 'REMORA sensors', ['Water', 18.4, .2, 1, ' °C'], 'Water, feeding, growth and losses', 'Farm assistants that warn staff early', 'Farm technology and feed companies'],
  ['fish', 'Water', 'Fish and coral keeping', 'REMORA sensors', ['Water', 25.1, .2, 1, ' °C'], 'Tank readings, photos and care notes', 'Equipment that knows a normal day', 'Aquarium equipment makers'],
  ['marine', 'Water', 'Marine biology', 'REMORA sensors', ['Salinity', 35, .1, 1, ' ppt'], 'Timed observations and scored video', 'Models that recognize species and behaviour', 'Research groups and ocean monitoring firms'],
  ['dive', 'Water', 'Diving and underwater inspection', 'REMORA DiveBot sensors', ['Water at 12 m', 14.6, .3, 1, ' °C'], 'Depth, temperature and labelled footage', 'Inspection AI for hulls, piers and pipes', 'Inspection and survey companies'],
  ['rept', 'Animals', 'Reptiles and amphibians', 'DRACO sensors', ['Basking spot', 38.4, .5, 1, ' °C'], 'Heat, humidity, weight and shedding', 'Habitat controllers for zoos and breeders', 'Habitat equipment makers and zoos'],
  ['vet', 'Animals', 'Veterinary practice, with RavenWard', '', null, 'Teaching cases with names removed and the owner’s permission', 'Assistants that support vets', 'Veterinary software companies'],
  ['horse', 'Animals', 'Horses and stables', 'Girth band, a concept', ['Heart rate', 35, 2, 0, ' bpm'], 'Stride, rest and training notes', 'Tools for trainers and stable managers', 'Equine technology companies'],
  ['bird', 'Animals', 'Birds and poultry', 'Smart perch, a concept', ['Weight', 412, 1, 0, ' g'], 'Weight, sound and visits', 'Flock monitoring for farms', 'Poultry technology companies'],
  ['pet', 'Animals', 'Cats and dogs', 'Light collar, a concept', ['Rest today', 11.2, .1, 1, ' h'], 'Movement, rest and behaviour', 'Tools for trainers and shelters', 'Pet technology companies'],
  ['breed', 'Animals', 'Breeding and genetics', 'REMORA or DRACO sensors', ['Incubator', 29.6, .1, 1, ' °C'], 'Lineage, hatch and survival records', 'Planning tools for conservation breeding', 'Breeding programs and laboratories'],
  ['crop', 'Land', 'Crops and greenhouses', 'Greenhouse sensors, planned', ['Soil moisture', 31, 1, 0, '%'], 'Soil, light, pests and yield', 'Advisers for growers', 'Farm software companies'],
  ['wild', 'Land', 'Wildlife and conservation', '', null, 'Labelled photos and sounds, with exact places removed', 'Species recognition for field teams', 'Conservation groups and survey firms'],
  ['solar', 'Land', 'Solar and energy', 'Citadel Solar, a concept', ['Output', 3.4, .2, 1, ' kW'], 'Output, faults and repairs', 'Fault finding for installers', 'Energy and maintenance companies'],
  ['weather', 'Land', 'Weather and environment', 'Outdoor sensors, planned', ['Air', 12.3, .3, 1, ' °C'], 'Local air, rain and water levels', 'Local risk and planning models', 'Insurers and planners'],
  ['mine', 'Land', 'Mining and geology', 'Ground sensors, planned', ['Ground movement', .4, .1, 1, ' mm'], 'Labelled samples, logs and ground readings', 'Survey and safety models', 'Mining and survey companies'],
  ['forest', 'Land', 'Forestry', 'Outdoor sensors, planned', ['Wood moisture', 24, 1, 0, '%'], 'Tree health, growth and labelled photos', 'Forest health models', 'Forestry technology companies'],
  ['build', 'Trades', 'Construction and inspection', '', null, 'Labelled site photos and defect notes', 'Inspection assistants', 'Construction software companies'],
  ['machine', 'Trades', 'Machines and manufacturing', 'Machine sensors, planned', ['Vibration', 2.1, .1, 1, ' mm/s'], 'Vibration, faults and repair notes', 'Tools that predict a breakdown', 'Factories and maintenance firms'],
  ['auto', 'Trades', 'Vehicles and mechanics', 'Vehicle sensors, planned', ['Battery', 12.6, .1, 1, ' V'], 'Faults, fixes and test readings', 'Repair assistants for workshops', 'Vehicle service companies'],
  ['air', 'Trades', 'Aviation upkeep', '', null, 'Your own training examples, never an operator’s records', 'Training tools for technicians', 'Aviation training companies'],
  ['log', 'Trades', 'Transport and warehouses', 'Cargo sensors, planned', ['Cold store', 3.8, .2, 1, ' °C'], 'Cold chain readings, routes and packing methods', 'Planning tools for deliveries', 'Logistics software companies'],
  ['food', 'Trades', 'Food and kitchens', 'Kitchen sensors, planned', ['Fridge', 3.6, .2, 1, ' °C'], 'Tested recipes, yields and storage readings', 'Kitchen planning and safety tools', 'Food technology companies'],
  ['trade', 'Trades', 'Repair and skilled trades', '', null, 'Step-by-step fixes, with photos', 'Assistants for technicians', 'Field service companies'],
  ['secure', 'Trades', 'Security and safety', '', null, 'Checklists and drills, with no real incidents or sites', 'Training tools for officers', 'Security training companies'],
  ['lang', 'Knowledge', 'Languages and translation', '', null, 'Checked translations of trade terms', 'Professional translation models', 'Translation and publishing companies'],
  ['sport', 'Knowledge', 'Sport and coaching', '', null, 'Training plans and labelled technique, with no health records', 'Coaching tools', 'Sport technology companies'],
  ['teach', 'Knowledge', 'Teaching and training', '', null, 'Lessons, exercises and explained answers', 'Tutors for one profession', 'Education companies'],
  ['design', 'Knowledge', 'Design, sound and 3D', '', null, 'Original work with its editable files', 'Tools for professional designers', 'Design software and game companies']
].map(a => ({ id: a[0], group: a[1], name: a[2], kit: a[3], live: a[4], add: a[5], ai: a[6], buyer: a[7], sell: !!a[7] }));
const niche = id => NICHES.find(n => n.id === id) || NICHES[0];
/* s.days holds the days of live data for each niche */
const days = (s, id) => id ? s.days[id] || 0 : Object.values(s.days).reduce((a, b) => a + b, 0);
const points = (s, id) => days(s, id) + s.notes.filter(n => !id || n.n === id).length * NOTE;
const RARE = [['Easy to find', .5], ['Some exists', 1], ['Hard to find', 1.6]], DOCS = [['No notes yet', .4], ['Partly explained', .7], ['Fully explained', 1]];
const round = x => x < 1000 ? Math.round(x / 10) * 10 : Math.round(x / 50) * 50;
/* what it would cost a buyer to make the same thing again; a starting point for a price, never a promise */
const worth = (h, r, rare, docs) => { const b = h * r * RARE[rare][1] * DOCS[docs][1]; return { low: round(b * .5), mid: round(b), high: round(b * 1.5) }; };
const split = x => { const fee = Math.round(x * FEE); return { fee, you: x - fee }; };
const reading = (n, t) => n.live ? (n.live[1] + n.live[2] * Math.sin(t * .7 + n.live[1])).toFixed(n.live[3]) + n.live[4] : '';
return { FEE, NOTE, RATE, FULL, POOL, value, days, NICHES, niche, points, RARE, DOCS, worth, split, reading };
})();
