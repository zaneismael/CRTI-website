/* Placements for divers, fish keepers and researchers.
   The built-in list is unpaid: real companies, our own words, no logos. A paid or affiliate feed is loaded from the "adfeed" collection. */
(() => {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CO = {
  fluval: ['Fluval', 'https://www.fluvalaquatics.com/', 'k', 'Home aquarium brand owned by Rolf C. Hagen'],
  seachem: ['Seachem', 'https://www.seachem.com/', 'k', 'Aquarium and pond care products'],
  hikari: ['Hikari', 'https://www.hikariusa.com/', 'k', 'Species-specific fish and reptile diets'],
  redsea: ['Red Sea', 'https://redseafish.com/', 'k', 'Reef aquariums, salts and reef care'],
  brs: ['Bulk Reef Supply', 'https://www.bulkreefsupply.com/', 'k', 'Online reef aquarium store'],
  shearwater: ['Shearwater', 'https://www.shearwater.com/', 'd', 'Dive computers and transmitters'],
  suunto: ['Suunto', 'https://www.suunto.com/', 'd', 'Dive computers and sports watches'],
  scubapro: ['SCUBAPRO', 'https://scubapro.johnsonoutdoors.com/us', 'd', 'Scuba equipment. Runs a public affiliate program'],
  padi: ['PADI', 'https://www.padi.com/', 'd', 'Diver training, travel and club'],
  dan: ['Divers Alert Network', 'https://dan.org/', 'd', 'Diver insurance, safety and first aid training'],
  seabird: ['Sea-Bird Scientific', 'https://www.seabird.com/', 'r', 'Ocean sensors and CTDs'],
  rbr: ['RBR', 'https://rbr-global.com/', 'r', 'Oceanographic instruments, based in Ottawa'],
  ysi: ['YSI', 'https://www.ysi.com/', 'r', 'Water quality instruments'],
  loligo: ['Loligo Systems', 'https://loligosystems.com/', 'r', 'Fish respirometry chambers and swim tunnels'],
  biomark: ['Biomark', 'https://www.biomark.com/', 'r', 'PIT tags and readers for fish and wildlife'],
  solarm: ['Solarmeter', 'https://www.solarmeter.com/', 'h', 'UV index meters, including one for reptiles'],
  petsmart: ['PetSmart', 'https://www.petsmart.ca/', 'k', 'Pet retail chain in Canada and the United States']
};
const LIST = [
  ['petsmart', 'Setting up the rest of the room?', 'PetSmart sells tanks, stands, food and habitat equipment in store and online.'],
  ['petsmart', 'Picking up supplies this week?', 'PetSmart has aquarium and reptile sections in most Canadian stores.'],
  ['fluval', 'Setting up a first aquarium?', 'Fluval makes products for people who keep fish at home.'],
  ['fluval', 'Shop the Canadian site', 'Fluval has a Canadian site in English and French.'],
  ['fluval', 'Upgrading the tank you have?', 'See what Fluval offers for home aquariums.'],
  ['seachem', 'New water in the tank?', 'Seachem makes water conditioners for aquariums.'],
  ['seachem', 'Know your water', 'Seachem sells water testing supplies for aquariums.'],
  ['seachem', 'Time to look at your filter', 'Seachem makes filtration products for tanks and ponds.'],
  ['seachem', 'Keeping a pond?', 'Seachem has a range for ponds as well as aquariums.'],
  ['hikari', 'Food made for your species', 'Hikari makes diets for particular kinds of fish.'],
  ['hikari', 'Goldfish at home?', 'Hikari makes food for goldfish.'],
  ['hikari', 'Feeding koi', 'Hikari makes diets for koi.'],
  ['hikari', 'Frozen or freeze-dried?', 'Hikari sells both, next to its dry foods.'],
  ['hikari', 'Marine fish to feed?', 'Hikari has foods for saltwater fish too.'],
  ['redsea', 'Thinking of a reef?', 'Red Sea sells complete saltwater reef aquariums.'],
  ['redsea', 'Mixing salt this weekend', 'Red Sea makes salts for reef tanks.'],
  ['redsea', 'Reef care', 'Red Sea makes care products for reef tanks.'],
  ['redsea', 'Connected reef equipment', 'Red Sea sells smart devices under the ReefBeat name.'],
  ['brs', 'Many reef brands in one store', 'Bulk Reef Supply lists dozens of aquarium brands.'],
  ['brs', 'Stocking up for a reef tank', 'Compare reef brands at Bulk Reef Supply.'],
  ['shearwater', 'Choosing a dive computer', 'Shearwater specialises in computers for divers.'],
  ['shearwater', 'Diving a rebreather?', 'Shearwater makes computers for rebreather divers.'],
  ['shearwater', 'See your tank pressure', 'Shearwater sells transmitters that work with its computers.'],
  ['suunto', 'A dive computer for your wrist', 'Suunto makes dive computers.'],
  ['suunto', 'You dive, run and hike', 'Suunto makes sports watches as well as dive computers.'],
  ['suunto', 'Finding your way', 'Suunto makes compasses.'],
  ['scubapro', 'New gear for the season', 'SCUBAPRO makes equipment for scuba divers.'],
  ['scubapro', 'Kitting up?', 'Look through the SCUBAPRO range.'],
  ['padi', 'Take your first breath underwater', 'PADI teaches beginner courses such as Open Water Diver.'],
  ['padi', 'Ready for the next course?', 'PADI offers advanced and instructor training.'],
  ['padi', 'Where will you dive next?', 'PADI lists dive travel offers.'],
  ['padi', 'Dive more, with company', 'PADI Club is a membership for divers.'],
  ['dan', 'Covered before you descend', 'Divers Alert Network offers dive accident insurance.'],
  ['dan', 'Going away to dive?', 'Divers Alert Network offers travel insurance for divers.'],
  ['dan', 'Learn to help a buddy', 'Divers Alert Network teaches first aid.'],
  ['dan', 'Save the emergency line', 'Divers Alert Network runs a hotline at all hours.'],
  ['seabird', 'Measuring the ocean', 'Sea-Bird Scientific makes CTDs and ocean sensors.'],
  ['seabird', 'Bring back better samples', 'Sea-Bird Scientific makes water sampling systems.'],
  ['seabird', 'Sensors for robots at sea', 'Sea-Bird Scientific makes sensors for underwater vehicles.'],
  ['rbr', 'Ocean instruments from Ottawa', 'RBR has designed oceanographic instruments since 1973.'],
  ['rbr', 'Leave a logger in the water', 'RBR makes compact and standard data loggers.'],
  ['rbr', 'Profiling with floats and gliders', 'RBR makes CTDs for Argo floats and gliders.'],
  ['ysi', 'Water quality in the field', 'YSI makes sondes and handheld meters.'],
  ['ysi', 'Watching a site all year', 'YSI makes water monitoring buoys.'],
  ['ysi', 'From field to lab', 'YSI makes laboratory water analyzers.'],
  ['loligo', 'How hard is that fish working?', 'Loligo Systems makes respirometry chambers and swim tunnels.'],
  ['loligo', 'Studying larvae or small fish?', 'Loligo Systems makes a microplate respirometry system.'],
  ['biomark', 'Know one trout from another', 'Biomark makes PIT tags and readers for fish.'],
  ['biomark', 'Following a wild population?', 'Biomark makes monitoring systems for rivers and wildlife.'],
  ['solarm', 'What does your lizard really receive?', 'Solarmeter makes a UV index meter for reptile keepers.'],
  ['solarm', 'Bulbs fade before they fail', 'A UV index meter shows what a basking lamp still gives.']
].map(([c, t, x], i) => ({ id: 'b' + i, co: CO[c][0], url: CO[c][1], a: CO[c][2], t, x, free: 1 }));
let feed = [], now = null, last = null;
const get = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
/* the company that fits a page best is shown there first, until a paid feed is loaded */
const PIN = { divers: 'padi', dives: 'padi', 'divers-preorder': 'scubapro' };
const PAGES = { home: '', remora: 'k', fishkeepers: 'k', divers: 'd', dives: 'd', 'divers-preorder': 'd', marine: 'r', research: 'r', universities: 'r', knowledge: 'r', lab: 'r', herp: 'h', draco: 'h', marsh: 'h', shop: '', demos: '', branches: '', products: '', entertainment: '', projects: '', pricing: '', network: '' };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
/* A shuffled deck per audience is kept on the device, so nothing repeats until every card has been shown. */
const mem = {};
function next(a) {
  const pool = (feed.length ? feed : LIST).filter(s => !a || s.a === a), all = pool.length ? pool : LIST.filter(s => !a || s.a === a), key = 'crti.deck.' + (a || 'all'), ids = new Map(all.map(s => [s.id, s]));
  let deck = (get(key) || mem[key] || []).filter(i => ids.has(i));
  if (!deck.length) { deck = shuffle([...ids.keys()]); if (deck.length > 1 && now && deck[0] === now.id) deck.push(deck.shift()) }
  const id = deck.shift(); mem[key] = deck; put(key, deck); return ids.get(id);
}
/* An original scene for each company's kind of product. No company logos, packaging or photographs. */
const W0 = (a, b, x = '') => `<defs><linearGradient id="sw" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="sm" x2="1" y2="1"><stop stop-color="#f4f8fa"/><stop offset=".5" stop-color="#9fb0bb"/><stop offset="1" stop-color="#48555f"/></linearGradient><radialGradient id="sg"><stop stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>${x}</defs><path d="M0 0h320v210H0z" fill="url(#sw)"/>`, RAY = '<g fill="#fff" opacity=".1"><path d="M70 0L10 210h74L120 0zM170 0l-26 210h62L214 0zM262 0l10 210h48V60z"/></g>', FISH = (x, y, k, a, b, f = 1) => `<g transform="translate(${x} ${y}) scale(${k * f} ${k})"><path d="M-22 0Q-4-17 20-3q7 3 0 7Q-4 17-22 0z" fill="${a}"/><path d="M-20 0l-16-11q5 11 0 22z" fill="${b}"/><path d="M-6-11q8-12 18-3zM-2 10q6 9 12 1z" fill="${b}"/><circle cx="13" cy="-2" r="2.200" fill="#0a0d10"/><path d="M4-9q4 9 0 18" stroke="#fff" stroke-width="2.500" fill="none" opacity=".7"/></g>`, WEED = (x, h, c) => [0, 1, 2, 3].map(i => `<path d="M${x + i * 6} 200q${i % 2 ? 14 : -14}-${h / 2} ${i * 3 - 4}-${h - i * 9}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
const DIVE = (x, y, k, suit, tank, fin) => `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})"><path d="M-46 2l-32 10M-46-4l-34-4" stroke="${suit}" stroke-width="10" stroke-linecap="round"/><path d="M-76 8l-28 2 6 15 26-7zM-78-12l-27-10-2 16 26 6z" fill="${fin}"/><path d="M-50-12q34-12 72-6 12 4 10 16-10 12-44 12-30 0-40-8z" fill="${suit}"/><rect x="-32" y="-31" width="46" height="15" rx="7.500" fill="${tank}"/><path d="M14-24q16-4 25 9" stroke="#0c1216" stroke-width="3" fill="none"/><path d="M12 2l22 14 22-14" stroke="${suit}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="38" cy="-13" r="12" fill="#d9a07a"/><path d="M27-17q3-12 14-11 9 2 9 9l-12 1z" fill="${suit}"/><rect x="40" y="-19" width="13" height="10" rx="3" fill="#8fe6f4" stroke="#0c1216" stroke-width="2.500"/><rect x="44" y="-7" width="9" height="6" rx="2" fill="#0c1216"/></g>`;
const SCENE = {
  fluval: W0('#2a2430', '#151118') + `<path d="M0 176h320v34H0z" fill="#6d4a30"/><path d="M46 42h228v134H46z" fill="#0f7288"/><path d="M46 158q60-16 118 0t110-3v21H46z" fill="#d9b27a"/>${WEED(62, 100, '#3fa06a')}${WEED(232, 122, '#5cb86c')}<path d="M130 176q10-40 44-34 30 4 34 34z" fill="#4a5560"/>${FISH(150, 90, 1, '#ff8d3a', '#ffbf6a')}${FISH(208, 116, .7, '#6fe0ff', '#c8f4ff', -1)}${FISH(104, 122, .6, '#ff8d3a', '#ffbf6a')}<path d="M46 42h228v10H46z" fill="#fff" opacity=".45"/><path d="M58 52l30 0-26 100z" fill="#fff" opacity=".13"/><rect x="40" y="26" width="240" height="17" rx="5" fill="#0c0d10"/><path d="M70 43h180" stroke="#fff3c9" stroke-width="4"/>`,
  seachem: W0('#e9f5f8', '#8cc7d8') + `<ellipse cx="160" cy="192" rx="120" ry="14" fill="#2a6f86" opacity=".35"/>${[[96, '#2d7fd0'], [160, '#e59a2a'], [224, '#3da776']].map(([x, c], i) => `<g transform="translate(${x} ${i === 1 ? 0 : 14})"><path d="M-13 40h26v18q20 6 20 28v88q0 8-8 8h-50q-8 0-8-8V86q0-22 20-28z" fill="#fff" stroke="#a9c3cc" stroke-width="2"/><path d="M-33 104h66v52h-66z" fill="${c}"/><path d="M0 114q14 17 0 28-14-11 0-28z" fill="#fff"/><rect x="-16" y="24" width="32" height="18" rx="4" fill="${c}"/></g>`).join('')}`,
  hikari: W0('#0f5a63', '#062a33') + RAY + `<g transform="translate(150 120)"><path d="M-104 6Q-50-52 40-28q44 8 62 32-22 24-70 28Q-52 48-104 6z" fill="#fbf4ea"/><path d="M-60-20q24-26 60-14-6 26-30 26-26 2-30-12zM22-29q28 2 40 18-14 16-32 6-14-8-8-24zM-30 22q20-8 34 6-14 12-34 8z" fill="#e2451f"/><path d="M-100 6q-34-34-58-26 14 18 10 32 4 20-6 32 34 0 54-38zM-10-34q30-34 62-12l-14 18zM30 30q22 26 44 16l-14-22z" fill="#fbf4ea" opacity=".85"/><circle cx="82" cy="0" r="5" fill="#0a0d10"/><path d="M100 8q8 8 14 6" stroke="#e8c9a8" stroke-width="3" fill="none"/></g>${[[268, 40], [284, 66], [254, 74], [296, 96], [272, 104]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#b86a2a" stroke="#e9a65a"/>`).join('')}`,
  redsea: W0('#1a3f8a', '#071436') + `<g opacity=".5"><path d="M40 0l-20 210h46L74 0zM210 0l-20 210h70L250 0z" fill="#5f8bff" opacity=".4"/></g><path d="M0 210q10-60 70-54 40-38 88-6 52-34 92 8 44-6 70 52z" fill="#3b2c58"/>${[[60, 154, '#ff5fa2'], [150, 140, '#6fffcf'], [246, 156, '#ffb347']].map(([x, y, c]) => [-34, -18, 0, 18, 34].map(a => `<path d="M${x} ${y + 14}q${a * .4}-28 ${a}-50" stroke="${c}" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="${x + a}" cy="${y - 37}" r="6" fill="#fff" opacity=".7"/>`).join('')).join('')}${FISH(196, 66, 1, '#ffe14a', '#ffc21e')}${FISH(100, 60, .75, '#3f7dff', '#ffe14a', -1)}`,
  brs: W0('#f1e6d2', '#c9a878') + `<path d="M0 178h320v32H0z" fill="#8a6640"/>${[[56, 106, 78, 72], [140, 86, 92, 92], [238, 122, 56, 56], [78, 58, 56, 48]].map(([x, y, w, h], i) => `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${['#c98f4e', '#b97c3c', '#d39c5c', '#dcae74'][i]}"/><path d="M${x + w * .42} ${y}h${w * .16}v${h}h-${w * .16}z" fill="#f5e4c2" opacity=".8"/><path d="M${x} ${y}h${w}" stroke="#7d5224" stroke-width="3"/>`).join('')}<g transform="translate(186 132)"><path d="M0 22Q-26 12-30-14M0 22Q-6-6-12-28M0 22Q6-8 14-28M0 22Q24 10 30-14" stroke="#e2508c" stroke-width="8" fill="none" stroke-linecap="round"/></g>`,
  shearwater: W0('#0a4a6b', '#03141f') + RAY + `<path d="M96 0h128v46H96zM96 164h128v46H96z" fill="#15191d"/><rect x="78" y="42" width="164" height="126" rx="22" fill="#1d2227" stroke="url(#sm)" stroke-width="5"/><rect x="94" y="58" width="132" height="94" rx="8" fill="#02070a"/><g font-family="system-ui,sans-serif" font-weight="600"><text x="106" y="98" font-size="34" fill="#7dffb0">18.4</text><text x="106" y="138" font-size="30" fill="#fff">32:10</text><text x="184" y="96" font-size="15" fill="#6fd3e6">m</text><text x="188" y="136" font-size="13" fill="#6fd3e6">min</text></g><path d="M212 72v66" stroke="#ffb347" stroke-width="6"/>`,
  suunto: W0('#dfe7ea', '#7f99a4') + `<path d="M0 210l70-88 44 40 60-92 62 84 30-26 54 82z" fill="#4c6470"/><path d="M174 70l-22 34 18-6 10 14 12-18z" fill="#fff"/><path d="M130 0h60v54h-60zM130 156h60v54h-60z" fill="#1b2024"/><circle cx="160" cy="105" r="62" fill="url(#sm)"/><circle cx="160" cy="105" r="50" fill="#0a0e11"/>${Array.from({ length: 24 }, (_, i) => `<path d="M160 61v${i % 6 ? 5 : 10}" stroke="#fff" stroke-width="2" transform="rotate(${i * 15} 160 105)"/>`).join('')}<path d="M160 74l9 31-9 31-9-31z" fill="#fff"/><path d="M160 74l9 31h-18z" fill="#ff4f3a"/>`,
  scubapro: W0('#0d5d86', '#041f33') + RAY + `<g transform="translate(108 112)"><path d="M0-52Q-56-70-88-20" stroke="#12171b" stroke-width="13" fill="none"/><circle r="48" fill="#171c21"/><circle r="38" fill="url(#sm)"/><circle r="26" fill="#20272d"/>${[0, 60, 120, 180, 240, 300].map(a => `<rect x="-3" y="-23" width="6" height="14" rx="3" fill="#8fa2ad" transform="rotate(${a})"/>`).join('')}<path d="M-24 40h48l10 26h-68z" fill="#12171b"/></g><g transform="translate(238 104) rotate(14)"><path d="M-20-82h40l24 128q-44 32-88 0z" fill="#ffcf2e"/><path d="M-12-50l-10 98M0-50v106M12-50l10 98" stroke="#c4910c" stroke-width="4"/><path d="M-22-92h44v26h-44z" fill="#12171b"/></g>`,
  padi: W0('#3fc0de', '#064468') + RAY + `<path d="M0 22q40-12 80 0t80 0 80 0 80 0V0H0z" fill="#e6f9fd"/><path d="M196 4h74l-12 20h-52z" fill="#f4f7f8"/><path d="M196 4h74l-3 6h-67z" fill="#e8553a"/><path d="M232 24v34" stroke="#d9eef4" stroke-width="2"/><path d="M0 210v-26q34-22 70-8 30-18 62 2 40-16 78-2 46-20 110 4v30z" fill="#0b3a4c"/>${[[24, 184, '#ff7f6a'], [52, 180, '#ffc45c'], [284, 184, '#ff7fae'], [262, 190, '#7fe0c0']].map(([x, y, c]) => [-12, -4, 4, 12].map(a => `<path d="M${x} ${y + 12}q${a * .5}-14 ${a}-26" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/>`).join('')).join('')}${DIVE(108, 92, 1, '#16222c', '#ffc93a', '#ff7a3a')}${DIVE(226, 118, -.86, '#1d4f8c', '#e8eef2', '#7fe0c0')}<g fill="none" stroke="#d9a07a" stroke-width="4.500" stroke-linecap="round"><circle cx="169" cy="92" r="6"/><path d="M174 88l6-11M176 91l10-7M176 95l11-1"/></g>${[[128, 62, 5], [134, 46, 7], [127, 32, 5], [200, 90, 4], [195, 76, 6], [202, 60, 4]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#fff" opacity=".5"/>`).join('')}${FISH(40, 142, .5, '#ffd95a', '#ffb52e')}${FISH(66, 154, .42, '#ffd95a', '#ffb52e')}${FISH(150, 168, .45, '#ffd95a', '#ffb52e', -1)}`,
  dan: W0('#0c4f73', '#04202f') + RAY + `<g transform="translate(160 106)"><circle r="68" fill="none" stroke="#fff" stroke-width="27"/><circle r="68" fill="none" stroke="#ff5636" stroke-width="27" stroke-dasharray="53.400 53.400" stroke-dashoffset="26"/><circle r="83" fill="none" stroke="#e9d9ae" stroke-width="4" stroke-dasharray="40 90"/><path d="M-10-30h20v20h20v20h-20v20h-20v-20h-20v-20h20z" fill="#fff"/></g>`,
  seabird: W0('#0b3f63', '#020c18') + RAY + `<path d="M160 0v34" stroke="#e8eef1" stroke-width="3"/><g stroke="#ffcf3a" stroke-width="5" fill="none"><ellipse cx="160" cy="52" rx="78" ry="18"/><ellipse cx="160" cy="176" rx="78" ry="18"/><path d="M82 52v124M238 52v124M160 34L96 44M160 34l64 10"/></g>${[-58, -30, 0, 30, 58].map((x, i) => `<g transform="translate(${160 + x} ${i % 2 ? 62 : 68})"><rect x="-11" width="22" height="92" rx="9" fill="url(#sm)"/><rect x="-11" y="10" width="22" height="7" fill="#2b7fb8"/><rect x="-11" y="74" width="22" height="7" fill="#2b7fb8"/></g>`).join('')}`,
  rbr: W0('#115a78', '#03141f') + `<path d="M0 34q40-14 80 0t80 0 80 0 80 0V0H0z" fill="#d7eef5"/><path d="M150 34l8-26h16l8 26q-16 14-32 0z" fill="#ffb52e"/><path d="M166 40v170" stroke="#dfe9ed" stroke-width="2.500"/>${[74, 130].map((y, i) => `<g transform="translate(166 ${y})"><rect x="-20" width="40" height="42" rx="10" fill="${i ? '#e8eef1' : '#1b2228'}" stroke="#8fa2ad" stroke-width="2"/><circle cx="0" cy="16" r="8" fill="#49d3a8"/><path d="M-10 31h20" stroke="#8fa2ad" stroke-width="3"/></g>`).join('')}<path d="M210 176l12-34 14 22 14-44 14 32 14-18 16 42" stroke="#7dffd0" stroke-width="4" fill="none"/><path d="M30 176l14-20 14 10 14-30 14 18 14-10 16 32" stroke="#7dcfff" stroke-width="4" fill="none"/>`,
  ysi: W0('#bfe0d8', '#3f8b86') + `<path d="M0 122q50-16 100 0t110 0 110 0v88H0z" fill="#2a6f78"/><path d="M0 122q50-16 100 0t110 0 110 0" stroke="#e9fbfa" stroke-width="4" fill="none"/><path d="M236 122V76q0-28-34-28" stroke="#15191d" stroke-width="7" fill="none"/><rect x="222" y="118" width="28" height="70" rx="9" fill="url(#sm)"/><circle cx="230" cy="192" r="5" fill="#ff8d3a"/><circle cx="242" cy="192" r="5" fill="#49d3a8"/><rect x="82" y="18" width="116" height="134" rx="15" fill="#e8b52c" stroke="#7c5c08" stroke-width="3"/><rect x="96" y="32" width="88" height="56" rx="6" fill="#0b2a2c"/><g font-family="system-ui,sans-serif" font-weight="600" fill="#9dffd8"><text x="104" y="57" font-size="20">7.82 pH</text><text x="104" y="79" font-size="16">18.6 °C</text></g>${[0, 1, 2].map(i => `<circle cx="${112 + i * 28}" cy="116" r="10" fill="#2b3036"/>`).join('')}`
};
SCENE.loligo = W0('#0d4a5e', '#04202b') + `<rect x="30" y="66" width="260" height="84" rx="42" fill="#bfe6ee" opacity=".22" stroke="#dff6fa" stroke-width="4"/><path d="M52 90h46M52 108h64M52 126h46M226 90h40M210 108h60M226 126h40" stroke="#dff6fa" stroke-width="3" opacity=".6"/>${FISH(164, 108, 1.5, '#c9d6de', '#7f98a8')}<rect x="122" y="162" width="84" height="30" rx="6" fill="#10181d"/><path d="M130 180l12-8 10 6 12-10 12 8 20-6" stroke="#7dffd0" stroke-width="3" fill="none"/>`;
SCENE.biomark = W0('#5a8f7c', '#143c3c') + `<path d="M0 60q80-22 160 0t160 0v150H0z" fill="#1d6464" opacity=".75"/>${FISH(150, 124, 2.5, '#b7a06a', '#7d6b3f')}<g transform="translate(150 118) rotate(-8)"><rect x="-17" y="-5" width="34" height="10" rx="5" fill="#fff"/><rect x="-10" y="-3" width="20" height="6" rx="3" fill="#c06a2b"/></g><path d="M176 92q18 24 0 48M190 80q30 36 0 72" stroke="#ffe6a3" stroke-width="4" fill="none"/>`;
SCENE.solarm = W0('#f0b45a', '#8a4a22') + `<circle cx="250" cy="44" r="66" fill="#fff3c4" opacity=".55"/><circle cx="250" cy="44" r="30" fill="#fff6d8"/><path d="M0 178q90-34 180-8t140-4v44H0z" fill="#5a3218"/><path d="M50 170q-30-4-42 12 26 2 46-4zM50 168q12-34 56-32 30 2 44 16 18-14 34-6 8 6-2 14-14 10-34 12l-60 6q-26 0-38-10z" fill="#6f7f3c"/><circle cx="172" cy="150" r="3.500" fill="#111"/><rect x="214" y="92" width="58" height="96" rx="9" fill="#f4e04a" stroke="#6d5d05" stroke-width="3"/><rect x="224" y="106" width="38" height="24" rx="3" fill="#1b2414"/><text x="243" y="124" text-anchor="middle" font-size="17" font-family="system-ui" font-weight="700" fill="#d9ff9b">3.4</text>`;
const sceneOf = s => SCENE[Object.keys(CO).find(k => CO[k][0] === s.co)] || W0('#0e4a5c', '#06222c') + RAY + (s.a === 'k' ? FISH(160, 105, 2.4, '#ff9a4a', '#ffc27a') : '<circle cx="160" cy="105" r="60" fill="none" stroke="#fff" stroke-width="6"/>');
const css = `<style>.spot .w{padding-block:26px}.spot .bx{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);background:#0b0f13;color:#f1f4f6;border-radius:18px;overflow:hidden;align-items:center}.spot svg{width:100%;height:100%;min-height:220px;display:block}.spot h3{font-size:clamp(23px,3vw,32px);line-height:1.12;color:#fff}.spot .t{display:grid;gap:10px;justify-items:start;padding:clamp(18px,3vw,34px)}.spot .n,.spot .tp{font-size:14px;color:#b9c4cc}.spot .row a,.spot .row button{min-height:46px}.spot .ln{background:none!important;border:0!important;color:#dfe6ea!important;text-decoration:underline;text-underline-offset:4px;box-shadow:none!important}@media(max-width:700px){.spot .bx{grid-template-columns:minmax(0,1fr)}.spot svg{min-height:0;height:auto}}</style>`;
const host = u => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return 'the website' } };
function paint(el, a) {
  const s = now; el.innerHTML = css + `<div class="w"><div class="bx"><svg viewBox="0 0 320 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sceneOf(s)}</svg><div class="t"><span class="tp">${s.free ? 'Unpaid placement' : 'Advertisement'} for ${esc(s.co)}</span><h3>${esc(s.t)}</h3><p>${esc(s.x)}</p><div class="row"><a class="btn go" href="${esc(s.url)}" target="_blank" rel="noopener ${s.free ? '' : 'sponsored'}">Visit ${esc(host(s.url))}</a><button type="button" class="ln" data-spot>Show another</button></div><p class="n">${s.free ? esc(s.co) + ' did not pay for this and is not a CRTI partner. The drawing is ours. ' + BRAND + '.' : 'Paid for by ' + esc(s.co) + '.'}</p></div></div></div>`;
  el.querySelector('[data-spot]').onclick = () => { now = next(a); paint(el, a); el.querySelector('[data-spot]').focus({ preventScroll: true }) };
}
/* A reserved placement: a sample of what a paid spot would look like, shown while nobody has bought it. */
function slot(id, title, text, note) {
  const c = CO[id]; if (!c) return '';
  return css + `<aside class="spot sp-res" aria-label="Advertising space"><div class="w"><div class="bx"><svg viewBox="0 0 320 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sceneOf({ co: c[0], a: c[2] })}</svg><div class="t"><span class="tp sp-open">This space is open · sample placement</span><h3>${esc(title)}</h3><p>${esc(text)}</p><div class="row"><a class="btn go" href="#brands">Advertise here</a><a class="btn" href="${esc(c[1])}" target="_blank" rel="noopener">Visit ${esc(c[0])}</a></div><p class="n">${esc(c[0])} has not paid for this and is not a CRTI partner. ${esc(note || '')} We wrote these words ourselves, and no brand logos are used. Paid placements would be labelled Advertisement.</p></div></div></div></aside>`;
}
function place(view, main) {
  if (!(view in PAGES)) { last = view; return }
  const a = PAGES[view]; if (last !== view || !now) now = !feed.length && PIN[view] ? LIST.find(s => s.co === CO[PIN[view]][0]) : next(a); last = view;
  const el = document.createElement('aside'); el.className = 'spot'; el.setAttribute('aria-label', 'Advertisement'); paint(el, a);
  if (view === 'shop') return main.append(el);
  const hv = main.querySelector('[data-hero]'), top = hv && [...main.children].find(n => n.contains(hv)); if (top) return top.after(el);
  const kids = [...main.children].filter(n => n.tagName !== 'STYLE'); (kids.length > 1 ? kids[kids[0].matches('.subn') && kids.length > 2 ? 1 : 0] : main.lastElementChild).after(el);
}
function setFeed(rows) { feed = rows.filter(r => r && /^https:\/\//.test(r.url) && 'kdrh'.includes(r.a) && r.a).map((r, i) => ({ ...r, id: 'f' + i, free: 0 })) }
(async () => { const db = window.claude && claude.use ? await claude.use('db').catch(() => null) : null; if (db) db.collection('adfeed').onSnapshot(s => setFeed(s.docs.flatMap(d => d.data().rows || [])), () => {}) })();
/* one unpaid suggestion for each profession, for the ad landing pages: [name, address, what it makes, professions] */
const WORK = [
  ['Snap-on', 'https://www.snapon.com/', 'Tools and diagnostics for repair shops', 'auto'], ['Fluke', 'https://www.fluke.com/', 'Handheld test and measurement tools', 'machine trade eng code data cyber'],
  ['Farnam', 'https://www.farnam.com/', 'Care products for horses', 'horse'], ['Lafeber', 'https://lafeber.com/', 'Food for pet birds', 'bird'], ['KONG', 'https://www.kongcompany.com/', 'Toys for dogs and cats', 'pet vet'],
  ['Hanna Instruments', 'https://www.hannainst.com/', 'pH meters and laboratory testing equipment', 'chem waterq aquap'], ['Thermo Fisher Scientific', 'https://www.thermofisher.com/', 'Laboratory equipment and cold storage', 'cult pharm'], ['PASCO', 'https://www.pasco.com/', 'Sensors and equipment for teaching science', 'math school teach'],
  ['Davis Instruments', 'https://www.davisinstruments.com/', 'Weather stations', 'crop weather forest'], ['Garmin', 'https://www.garmin.com/', 'Marine electronics', 'ship'], ['Leica Geosystems', 'https://leica-geosystems.com/', 'Surveying and measuring instruments', 'estate build mine'],
  ['ThermoWorks', 'https://www.thermoworks.com/', 'Thermometers for kitchens', 'food'], ['Enphase', 'https://enphase.com/', 'Solar microinverters and batteries', 'solar'], ['Wildlife Acoustics', 'https://www.wildlifeacoustics.com/', 'Sound recorders for wildlife research', 'wild'],
  [...CO.ysi.slice(0, 2), CO.ysi[3], 'aqua hatch lab public'], [...CO.solarm.slice(0, 2), CO.solarm[3], 'rept zoo exotic rstore rescue insect amph terr breed'], [...CO.redsea.slice(0, 2), CO.redsea[3], 'coral venue'], [...CO.fluval.slice(0, 2), CO.fluval[3], 'fish store service'], [...CO.rbr.slice(0, 2), CO.rbr[3], 'marine'], [...CO.padi.slice(0, 2), CO.padi[3], 'dive']
];
const BRAND = '<a href="#brands">Is this your brand? See how to advertise here</a>';
const strip = id => { const x = WORK.find(w => w[3].split(' ').includes(id)); return x ? `<aside class="rb" style="padding-block:34px" aria-label="Advertisement"><div class="w" style="display:grid;gap:6px;border-block:1px solid var(--line);padding-block:22px"><p class="s mut" style="margin:0">Unpaid placement</p><p style="margin:0;font-size:22px"><a href="${x[1]}" target="_blank" rel="noopener">${esc(x[0])}</a>. ${esc(x[2])}.</p><p class="s mut" style="margin:0">${esc(x[0])} did not pay for this and is not a CRTI partner. ${BRAND}.</p></div></aside>` : ''; };
document.head.append(Object.assign(document.createElement('style'), { textContent: '.sp-res .bx{border-style:dashed;border-color:#6b6253}.sp-open{color:#d6af6a!important}' }));
window.SPOTS = { strip, WORK, sceneOf, place, slot, setFeed, CO, LIST, esc, next, count: () => feed.length };
})();
