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
  ['code', 'Professions', 'Software engineering', '', null, 'Your own code, with the bug, the fix and the test', 'Coding assistants', 'AI and developer tool companies'],
  ['invest', 'Professions', 'Finance and investment analysis', '', null, 'Valuations and forecasts of invented companies, with your reasoning', 'Research assistants for analysts', 'Finance software companies'],
  ['money', 'Professions', 'Accounting and audit', '', null, 'Worked examples with invented figures', 'Bookkeeping and audit assistants', 'Finance software companies'],
  ['data', 'Professions', 'Data analysis and software', '', null, 'Cleaning tools, tests and tidy datasets', 'Every model that needs clean data', 'AI and data companies'],
  ['cyber', 'Professions', 'Cybersecurity', '', null, 'Defence checklists and practice cases, never real client systems', 'Assistants for security teams', 'Security software companies'],
  ['insure', 'Professions', 'Insurance and risk', '', null, 'Worked claim examples with invented people', 'Claim and risk assistants', 'Insurance technology companies'],
  ['estate', 'Professions', 'Property and architecture', 'Building sensors, planned', ['Indoor air', 21.2, .2, 1, ' °C'], 'Plans, surveys and building readings that you own', 'Building and planning assistants', 'Property technology companies'],
  ['pharm', 'Science', 'Pharmacy and pharmacology', 'Cold Store Monitor, planned', ['Cold store', 4.8, .3, 1, ' °C'], 'Storage records, and teaching cases with invented patients', 'Training tools for health workers', 'Medical education companies'],
  ['chem', 'Science', 'Chemistry and materials', 'Bench Logger, planned', ['pH', 7.02, .04, 2, ''], 'Methods, results and failures you may share', 'Laboratory assistants', 'Laboratory software and materials companies'],
  ['math', 'Science', 'Physics and mathematics', 'Motion Logger, planned', ['One swing', 1.79, .01, 2, ' s'], 'Timed experiments, and original problems with checked solutions', 'Models that reason step by step', 'AI and education companies'],
  ['cult', 'Science', 'Microbiology and cell culture', 'Petri Reader, planned', ['Colonies', 34, 1, 0, ''], 'Dish pictures with the count you checked, and never a patient’s sample', 'Colony counting and culture assistants', 'Laboratory equipment and software companies'],
  ['navy', 'Water', 'Navy and working divers', '', null, 'Nothing leaves the team. Logs stay on your own equipment', '', ''],
  ['ship', 'Water', 'Shipping and boats', 'Boat sensors, planned', ['Engine', 82, 1, 0, ' °C'], 'Engine readings, repairs and routes you may share', 'Upkeep and planning tools for fleets', 'Marine technology companies'],
  ['aqua', 'Water', 'Aquaculture and fish farms', 'REMORA sensors', ['Water', 18.4, .2, 1, ' °C'], 'Water, feeding, growth and losses', 'Farm assistants that warn staff early', 'Farm technology and feed companies'],
  ['fish', 'Water', 'Fish and coral keeping', 'REMORA sensors', ['Water', 25.1, .2, 1, ' °C'], 'Tank readings, photos and care notes', 'Equipment that knows a normal day', 'Aquarium equipment makers'],
  ['marine', 'Water', 'Marine biology', 'REMORA sensors', ['Salinity', 35, .1, 1, ' ppt'], 'Timed observations and scored video', 'Models that recognize species and behaviour', 'Research groups and ocean monitoring firms'],
  ['dive', 'Water', 'Diving and underwater inspection', 'REMORA DiveBot sensors', ['Water at 12 m', 14.6, .3, 1, ' °C'], 'Depth, temperature and labelled footage', 'Inspection AI for hulls, piers and pipes', 'Inspection and survey companies'],
  ['store', 'Water at work', 'Aquarium and fish stores', 'REMORA sensors', ['Water', 25, .2, 1, ' °C'], 'Water, stock and losses for each tank, with no customer names', 'Stock care assistants for stores', 'Aquarium trade and equipment companies'],
  ['service', 'Water at work', 'Aquarium maintenance', 'REMORA sensors', ['Water', 25, .2, 1, ' °C'], 'Visits, readings and fixes, with the customer removed', 'Service planning tools', 'Aquarium service and equipment companies'],
  ['public', 'Water at work', 'Public aquariums', 'REMORA sensors', ['Water', 25, .2, 1, ' °C'], 'Quarantine and small exhibit records', 'Husbandry assistants for aquarists', 'Aquariums and zoo software companies'],
  ['coral', 'Water at work', 'Coral farming', 'REMORA sensors', ['Water', 25, .2, 1, ' °C'], 'Growth, colour and water, piece by piece', 'Growth models for coral farms and restoration', 'Coral farms and restoration groups'],
  ['hatch', 'Water at work', 'Hatcheries', 'REMORA sensors', ['Water', 25, .2, 1, ' °C'], 'Spawns, hatch rates and the water behind them', 'Hatch planning tools', 'Aquaculture and breeding companies'],
  ['aquap', 'Water at work', 'Aquaponics', 'REMORA sensors', ['Water', 25, .2, 1, ' °C'], 'Fish, plants and water recorded together', 'Balance advisers for aquaponic growers', 'Greenhouse and farm technology companies'],
  ['lab', 'Water at work', 'Aquatic research laboratories', 'REMORA sensors', ['Water', 25, .2, 1, ' °C'], 'Tank conditions beside your own approved study', 'Models for laboratory animal care', 'Research and laboratory software companies'],
  ['waterq', 'Water at work', 'Water quality science', 'REMORA sensors', ['Water', 25, .2, 1, ' °C'], 'Sampled readings with the method you used', 'Water quality models', 'Environmental monitoring companies'],
  ['school', 'Water at work', 'Science teaching', 'REMORA or DRACO sensors', ['Water', 25, .2, 1, ' °C'], 'Class experiments with no pupil names', 'Science tutors', 'Education companies'],
  ['venue', 'Water at work', 'Hotels, offices and display tanks', 'REMORA sensors', ['Water', 25, .2, 1, ' °C'], 'Upkeep records for display tanks', 'Building upkeep assistants', 'Building and hospitality software companies'],
  ['zoo', 'Animals at work', 'Zoos and reptile houses', 'DRACO sensors', ['Warm end', 31.2, .4, 1, ' °C'], 'Habitat, feeding and behaviour records', 'Husbandry assistants for keepers', 'Zoos and zoo software companies'],
  ['exotic', 'Animals at work', 'Exotic animal practice', 'DRACO or REMORA sensors', ['Warm end', 31.2, .4, 1, ' °C'], 'Recovery conditions, with the owner removed and permission given', 'Assistants for exotic animal vets', 'Veterinary software companies'],
  ['rstore', 'Animals at work', 'Reptile and pet stores', 'DRACO sensors', ['Warm end', 31.2, .4, 1, ' °C'], 'Habitat and stock records with no customer names', 'Stock care assistants for stores', 'Pet trade and equipment companies'],
  ['rescue', 'Animals at work', 'Reptile rescue and rehabilitation', 'DRACO sensors', ['Warm end', 31.2, .4, 1, ' °C'], 'Intake, recovery and release records, with places removed', 'Recovery planning tools', 'Rescue groups and wildlife organizations'],
  ['insect', 'Animals at work', 'Insect farming', 'DRACO sensors', ['Warm end', 31.2, .4, 1, ' °C'], 'Heat, humidity, hatch and yield', 'Climate advisers for insect farms', 'Feed and farm technology companies'],
  ['amph', 'Animals at work', 'Amphibian conservation', 'DRACO sensors', ['Warm end', 31.2, .4, 1, ' °C'], 'Breeding conditions and survival, with places removed', 'Conservation breeding tools', 'Conservation breeding programs'],
  ['terr', 'Animals at work', 'Terrarium design', 'DRACO sensors', ['Warm end', 31.2, .4, 1, ' °C'], 'Plant and climate records for the habitats you build', 'Design assistants for living displays', 'Habitat and garden companies'],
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
/* One account for each profession: niche -> [what the person is called, name of the daily record, its fields [label, unit, lowest, highest]].
   The rest use WORK. A daily record is private until the person chooses to sell or share it. */
const WORK = ['Work record', [['Hours on it', 'h', 0, 24]]];
const FISHF = [['Water temperature', '°C', 0, 40], ['pH', '', 0, 14], ['Salinity', 'ppt', 0, 60]], REPTF = [['Warm end', '°C', 0, 70], ['Cool end', '°C', 0, 50], ['Humidity', '%', 0, 100]], BREEDF = [['Eggs', '', 0, 1000000], ['Hatched', '', 0, 1000000], ['Alive after 30 days', '', 0, 1000000]];
const ACC = {
  store: ['Aquarium store owner', 'Tank round', FISHF],
  service: ['Aquarium maintenance technician', 'Service visit', FISHF],
  public: ['Public aquarium keeper', 'Exhibit check', FISHF],
  coral: ['Coral farmer', 'Growth check', FISHF],
  hatch: ['Hatchery manager', 'Hatch record', BREEDF],
  aquap: ['Aquaponics grower', 'System check', FISHF],
  lab: ['Aquatic research scientist', 'Tank record', FISHF],
  waterq: ['Water quality scientist', 'Sample record', FISHF],
  school: ['Science teacher', 'Class observation', FISHF],
  venue: ['Venue or facilities manager', 'Display check', FISHF],
  zoo: ['Zookeeper', 'Enclosure check', REPTF],
  exotic: ['Exotic animal vet', 'Recovery check', REPTF],
  rstore: ['Reptile store owner', 'Habitat round', REPTF],
  rescue: ['Rescue or rehabilitation worker', 'Intake check', REPTF],
  insect: ['Insect farmer', 'Colony check', REPTF],
  amph: ['Amphibian conservation specialist', 'Breeding check', REPTF],
  terr: ['Terrarium designer', 'Build check', REPTF],
  dive: ['Diver', 'Dive log', [['Deepest point', 'm', 0, 330], ['Time under water', 'min', 0, 1440], ['Water temperature', '°C', -2, 40]]],
  navy: ['Working diver', 'Dive log', [['Deepest point', 'm', 0, 330], ['Time under water', 'min', 0, 1440]]],
  fish: ['Fish keeper', 'Tank check', [['Water temperature', '°C', 0, 40], ['pH', '', 0, 14], ['Salinity', 'ppt', 0, 60]]],
  marine: ['Marine biologist', 'Observation', [['Water temperature', '°C', -2, 40], ['Salinity', 'ppt', 0, 60], ['Animals counted', '', 0, 100000]]],
  aqua: ['Fish farmer', 'Pen check', [['Water temperature', '°C', -2, 40], ['Oxygen', 'mg/L', 0, 30], ['Losses', '', 0, 1000000]]],
  breed: ['Breeder', 'Spawn or clutch record', [['Eggs', '', 0, 1000000], ['Hatched', '', 0, 1000000], ['Alive after 30 days', '', 0, 1000000]]],
  rept: ['Reptile and amphibian keeper', 'Habitat check', [['Basking spot', '°C', 0, 70], ['Cool end', '°C', 0, 50], ['Humidity', '%', 0, 100]]],
  horse: ['Horse owner', 'Stable check', [['Resting heart rate', 'bpm', 10, 260], ['Exercise', 'min', 0, 1440]]],
  bird: ['Bird keeper', 'Perch check', [['Weight', 'g', 0, 200000]]], pet: ['Cat and dog owner', 'Daily check', [['Weight', 'kg', 0, 150], ['Exercise', 'min', 0, 1440]]],
  solar: ['Solar owner', 'Panel check', [['Energy today', 'kWh', 0, 100000]]], crop: ['Farmer or agronomist', 'Field check', [['Soil moisture', '%', 0, 100], ['Rain', 'mm', 0, 2000]]],
  mine: ['Geologist', 'Site record', [['Ground movement', 'mm', -10000, 10000]]], machine: ['Machine operator', 'Machine check', [['Vibration', 'mm/s', 0, 1000], ['Running time', 'h', 0, 24]]],
  auto: ['Mechanic', 'Repair record', [['Hours on it', 'h', 0, 24]]], ship: ['Mariner', 'Engine log', [['Engine temperature', '°C', -40, 200], ['Running time', 'h', 0, 24]]],
  eng: ['Engineer', 'Test record', [['Load', '%', 0, 1000], ['Hours on it', 'h', 0, 24]]], law: ['Lawyer'], med: ['Doctor or nurse'], money: ['Accountant'], invest: ['Finance analyst'], code: ['Software engineer'], data: ['Data analyst'], cyber: ['Cybersecurity specialist'], insure: ['Insurance specialist'], estate: ['Architect or property specialist'], pharm: ['Pharmacist', 'Cold store check', [['Warmest', '°C', -90, 60], ['Coldest', '°C', -90, 60]]], chem: ['Chemist', 'Bench record', [['pH', '', 0, 14], ['Temperature', '°C', -90, 1000]]], math: ['Physicist or mathematician', 'Experiment or problem', [['Hours on it', 'h', 0, 24]]], cult: ['Microbiologist', 'Dish record', [['Colonies', '', 0, 100000], ['Hours in the incubator', 'h', 0, 10000]]], vet: ['Veterinarian'],
  wild: ['Wildlife observer'], weather: ['Weather observer', 'Weather check', [['Air temperature', '°C', -90, 60], ['Rain', 'mm', 0, 2000]]], forest: ['Forester'], build: ['Builder or inspector'], air: ['Aviation technician'], log: ['Transport specialist'], food: ['Chef or food specialist'], trade: ['Skilled tradesperson'], secure: ['Security specialist'], lang: ['Translator'], sport: ['Coach'], teach: ['Teacher'], design: ['Designer']
};
/* what the device does for someone at work. Never promise more than the kit's own sensors */
const WHY = {
  store: 'Know which sales tank is slipping before the shop opens.',
  service: 'See a customer’s tank between visits, with their permission.',
  public: 'For quarantine and smaller exhibit tanks, beside your own test kit.',
  coral: 'Salinity and pH beside photos of growth.',
  hatch: 'Every batch keeps the water it was raised in.',
  aquap: 'Watch the fish tank that feeds your plants.',
  lab: 'A dated record of conditions for every tank in a study.',
  waterq: 'For sample tanks on a bench. It is not certified for drinking water.',
  school: 'A living experiment, with real numbers for every lesson.',
  venue: 'Get a warning about the lobby tank before a guest notices.',
  zoo: 'Heat and humidity for each enclosure, day and night.',
  exotic: 'Know the recovery tank held its heat overnight.',
  rstore: 'Every display habitat, checked from one phone.',
  rescue: 'A steady habitat while an animal recovers.',
  insect: 'Heat and humidity decide the yield. Record both.',
  amph: 'Water, air and humidity in one record.',
  terr: 'Show a customer that the habitat you built stays balanced.',
  marine: 'Salinity, pH and a microscope beside your own notes.',
  aqua: 'For hatchery and quarantine tanks, not open pens.',
  breed: 'Every clutch and spawn keeps the conditions it came from.',
  dive: 'Depth, time and temperature, logged for you.',
  chem: 'pH and temperature in one record, beside the method you used.',
  pharm: 'Know the fridge held its temperature all night.',
  math: 'Time it, see the error, and keep the working.',
  cult: 'Every dish counted the same way, with the picture kept.',
  law: 'Answers that point to the clause they came from.',
  cyber: 'A first look at a suspicious link, without opening it.',
  fish: 'Know what changed in your tank overnight.',
  rept: 'Is the basking spot really right? Now you know.'
};
const account = id => { const a = ACC[id] || ['Member']; return { title: a[0], log: a[1] || WORK[0], fields: a[2] || WORK[1], why: WHY[id] || '' }; };
/* Devices. The prices match store.js, and a test checks it. "sale" is off for dive gear: a person's life can depend on it, so testers prove it first. */
const DEVICES = {
  nano: { name: 'REMORA Nano', price: 399, when: 'the second half of 2027', reads: 'Water temperature, level, leaks and movement', for: ['fish', 'service', 'school', 'exotic'], sale: true },
  standard: { name: 'REMORA Standard', price: 899, when: 'late 2027 to early 2028', reads: 'Everything in Nano, with salinity, pH and a microscope', for: ['fish', 'marine', 'breed', 'store', 'service', 'public', 'coral', 'hatch', 'aquap', 'lab', 'waterq', 'venue'], sale: true },
  pro: { name: 'REMORA Pro', price: 1499, when: 'the first half of 2028', reads: 'Everything in Standard, with a second camera and dosing', for: ['marine', 'aqua', 'breed', 'store', 'public', 'coral', 'hatch', 'aquap', 'lab', 'venue'], sale: true },
  scout: { name: 'DRACO Scout', price: 299, when: 'the second half of 2027', reads: 'Basking heat, the cool end and humidity', for: ['rept', 'breed', 'school', 'zoo', 'exotic', 'rstore', 'rescue', 'insect', 'terr'], sale: true },
  marsh: { name: 'DRACO Marsh', price: 379, when: 'late 2027 to early 2028', reads: 'Air, water, humidity, level and leaks', for: ['rept', 'zoo', 'exotic', 'rstore', 'rescue', 'amph', 'terr'], sale: true },
  dive: { name: 'REMORA DiveBot sensor kit', price: 899, when: 'the first half of 2028', reads: 'Depth, water temperature, heart rate and breathing', for: ['dive'], sale: false }
};
/* Tools: ideas with a working demonstration in tools.js. No price here, because none has been built. "soft" is a program, made to order through RavenForge. */
const IDEA = 'A concept. No device has been built, and it is not on sale.', ORDER = 'Made to order through RavenForge, on a system you control. The demonstration here is a small sample of it.';
const TOOLS = {
  petri: { name: 'Petri Reader', pic: 'petri', who: 'microbiologist', for: ['cult'], line: 'A camera that counts colonies, and shows you the ones it is unsure of.', does: 'Put the dish on the light. It takes the same picture every hour, counts the colonies, and rings any that seem to touch so you can decide.', reads: 'Colony count, size, colour and growth over time', now: IDEA, adds: 'Dish pictures with the count you checked', never: 'Names an organism, or diagnoses a person or an animal', soft: false },
  bench: { name: 'Bench Logger', pic: 'bench', who: 'chemist', for: ['chem'], line: 'pH and temperature, recorded beside your method.', does: 'Two probes and a screen. It draws the curve as you work, finds the steepest point, and keeps the readings with the method you used.', reads: 'pH and temperature, with the time of every reading', now: IDEA, adds: 'Methods, results and failures you may share', never: 'Gives instructions for making anything dangerous', soft: false },
  cold: { name: 'Cold Store Monitor', pic: 'cold', who: 'pharmacist', for: ['pharm'], line: 'It watches the medicine fridge all night.', does: 'A sensor sits among the stock and records every minute. If the fridge leaves its range, it says for how long, and what to set aside.', reads: 'Fridge temperature, time out of range and door openings', now: IDEA, adds: 'Fridge records, with the pharmacy’s name removed', never: 'Decides if a medicine is still safe. A pharmacist does', soft: false },
  motion: { name: 'Motion Logger', pic: 'motion', who: 'physicist or mathematician', for: ['math'], line: 'Times an experiment, and shows how sure it is.', does: 'It times movement without touching it, fits the model you choose, and always shows the uncertainty beside the answer.', reads: 'Time, distance and angle', now: IDEA, adds: 'Timed experiments, with your working', never: 'Hides an error to make a result look better', soft: false },
  link: { name: 'Link Check', who: 'cybersecurity specialist', for: ['cyber'], line: 'Reads a suspicious address without opening it.', does: 'Staff paste a link and see who really owns it, and why it looks wrong. Your own version would learn your company’s names and rules.', reads: 'The address only', now: ORDER, adds: 'Invented practice cases and the signs you look for', never: 'Opens the link, attacks a system or sends the address away', soft: true },
  law: { name: 'Hammurabi AI', who: 'lawyer', for: ['law'], line: 'Reads your documents, and points to the clause.', does: 'Ask about a document and it answers from that document alone. It shows the clause, points out what conflicts, and says so when the answer is not there.', reads: 'Documents you give it, kept on your own system', now: ORDER, adds: 'Your own templates and explanations, never client files', never: 'Gives legal advice, or mixes one client’s files with another’s', soft: true }
};
const tools = id => Object.entries(TOOLS).filter(t => t[1].for.includes(id)).map(([k, t]) => ({ id: k, ...t }));
const devices = id => Object.entries(DEVICES).filter(d => d[1].for.includes(id)).map(([k, d]) => ({ id: k, ...d }));
const niche = id => NICHES.find(n => n.id === id) || NICHES[0];
/* s.days holds the days of live data for each niche */
const days = (s, id) => id ? s.days[id] || 0 : Object.values(s.days).reduce((a, b) => a + b, 0);
const logs = (s, id) => (s.logs || []).filter(l => !id || l.n === id).length;
/* one point for a day of live data or a daily record, five for a checked note */
const points = (s, id) => days(s, id) + logs(s, id) + s.notes.filter(n => !id || n.n === id).length * NOTE;
const RARE = [['Easy to find', .5], ['Some exists', 1], ['Hard to find', 1.6]], DOCS = [['No notes yet', .4], ['Partly explained', .7], ['Fully explained', 1]];
const round = x => x < 1000 ? Math.round(x / 10) * 10 : Math.round(x / 50) * 50;
/* what it would cost a buyer to make the same thing again; a starting point for a price, never a promise */
const worth = (h, r, rare, docs) => { const b = h * r * RARE[rare][1] * DOCS[docs][1]; return { low: round(b * .5), mid: round(b), high: round(b * 1.5) }; };
const split = x => { const fee = Math.round(x * FEE); return { fee, you: x - fee }; };
const reading = (n, t) => n.live ? (n.live[1] + n.live[2] * Math.sin(t * .7 + n.live[1])).toFixed(n.live[3]) + n.live[4] : '';
return { TOOLS, tools, WHY, ACC, account, DEVICES, devices, logs, FEE, NOTE, RATE, FULL, POOL, value, days, NICHES, niche, points, RARE, DOCS, worth, split, reading };
})();
