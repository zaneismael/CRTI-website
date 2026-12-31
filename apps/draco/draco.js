/* DRACO engine: species profiles, simulated enclosure, fixed-rule alarms, growth, demand counts. No DOM, no network. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Draco = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const RS = 'https://www.rspca.org.uk/adviceandwelfare/pets/other', UV = 'https://jzar.org/jzar/article/view/150';
  // Every range names its source. null means the source gives no figure, and the app says so.
  const SPECIES = [
    { id: 'bearded', name: 'Bearded dragon', latin: 'Pogona vitticeps', shape: 'lizard', col: '#c9a066', habitat: 'Desert terrarium', bask: [38, 42], cool: [22, 26], hum: [30, 40], uvi: [3, 5], night: 20, weigh: 14, src: 'RSPCA bearded dragon care sheet', url: RS + '/beardeddragon' },
    { id: 'leopard', name: 'Leopard gecko', latin: 'Eublepharis macularius', shape: 'lizard', col: '#e0bd57', habitat: 'Desert terrarium', bask: [28, 30], cool: [24, 26], hum: [30, 40], uvi: [.4, 1], night: 18, weigh: 14, src: 'RSPCA leopard gecko care sheet', url: RS + '/leopardgecko' },
    { id: 'royal', name: 'Royal (ball) python', latin: 'Python regius', shape: 'snake', col: '#a07845', habitat: 'Tropical vivarium', bask: [30, 32], cool: [24, 26], hum: [50, 60], uvi: [.5, 1.5], night: null, weigh: 30, src: 'RSPCA royal python care page', url: RS + '/royalpython' },
    { id: 'crested', name: 'Crested gecko', latin: 'Correlophus ciliatus', shape: 'lizard', col: '#c87f4a', habitat: 'Tropical vivarium', bask: [26, 28], cool: [20, 24], hum: [40, 80], uvi: [.6, 1.4], night: 18, weigh: 14, src: 'RSPCA crested gecko care sheet; UV from the UV-Tool', url: RS + '/crestedgecko' },
    { id: 'frog', name: 'White’s tree frog', latin: 'Ranoidea caerulea', shape: 'frog', col: '#5fa87c', habitat: 'Amphibian environment', bask: [28, 29.5], cool: [24, 27], hum: [50, 70], uvi: null, night: 21, weigh: 30, src: 'Tree of Life Exotics veterinary care page', url: 'https://treeoflifeexotics.vet/education-resource-center/for-clients/amphibians/white-s-tree-frog-care' }
  ];
  const HABITATS = ['Desert terrarium', 'Tropical vivarium', 'Temperate enclosure', 'Paludarium', 'Semi-aquatic habitat', 'Amphibian environment', 'Breeding enclosure', 'Incubation system'];
  const LABELS = { manual: 'Entered by hand', sensor: 'Consumer sensor', calibrated: 'Calibrated sensor', lab: 'Laboratory', ai: 'AI observation', validated: 'Researcher validated' };
  const WEIGHT = { manual: .6, sensor: .7, calibrated: .9, lab: 1, ai: .3, validated: 1 };
  const sp = id => SPECIES.find(s => s.id === id);
  const rng = seed => { let x = seed; return () => (x = (x * 48271) % 2147483647) / 2147483647; };
  const isDay = h => { const c = ((h % 24) + 24) % 24; return c >= 7 && c < 19; };
  const center = r => (r[0] + r[1]) / 2;

  /** 24 hours at 15 minutes, ending at 14:00. Invented readings around the chosen species' ranges. */
  function simulate(s, scene, seed = 9) {
    const r = rng(seed), n = k => (r() - .5) * k, out = []; let cut = false;
    for (let i = 0; i <= 96; i++) {
      const h = -10 + i / 4, day = isDay(h), late = Math.max(0, i / 4 - 18), cool = center(s.cool), night = s.night == null ? s.cool[0] : Math.max(s.night + 1, s.cool[0] - 3);
      let bask = day ? center(s.bask) + n(.6) : night + 1 + n(.4), c = day ? cool + n(.5) : night + n(.4), hum = center(s.hum) + n(3), uvi = day ? (s.uvi ? center(s.uvi) : 1) + n(.12) : 0;
      if (scene === 'lamp' && day) bask = Math.max(cool + 1, bask - late * 4);
      if (scene === 'stuck' && day) { const hot = bask + late * 2.4; if (hot > s.bask[1] + 4) cut = true; bask = cut ? s.bask[1] + 4 - (late - 2) * .4 : hot; c += late * .5; }
      if (scene === 'dry') hum -= late * 4.5;
      if (scene === 'uv') uvi *= .3;
      out.push({ h, day, bask, cool: c, hum: Math.max(8, hum), uvi, cut, label: 'sensor' });
    }
    return out;
  }
  /** Fixed rules. The kit's own heat cut-off is separate from the app and from any AI. */
  function alarms(r, s) {
    const o = [], add = (level, id, text, act) => o.push({ level, id, text, act }), f = x => x.toFixed(1);
    if (r.cut) add(3, 'cut', 'The kit cut power to the heater because the basking spot passed its safety limit.', 'Check the thermostat before you turn the heater on again. Make sure the animal can reach the cool end.');
    else if (r.day && r.bask > s.bask[1] + .5) add(3, 'hot', `Basking spot is ${f(r.bask)} °C, above ${s.bask[1]} °C.`, 'Check the thermostat and lamp distance now.');
    if (r.day && r.bask < s.bask[0] - .5) add(2, 'cold', `Basking spot is ${f(r.bask)} °C, below ${s.bask[0]} °C.`, 'Check the lamp and its plug.');
    if (r.day && (r.cool > s.cool[1] + .5 || r.cool < s.cool[0] - .5)) add(2, 'cool', `Cool end is ${f(r.cool)} °C, outside ${s.cool[0]} to ${s.cool[1]} °C.`, 'The animal needs somewhere to cool down. Check ventilation and room temperature.');
    if (!r.day && s.night != null && r.cool < s.night) add(2, 'night', `Night temperature is ${f(r.cool)} °C, below ${s.night} °C.`, 'Add heat that gives no light.');
    if (r.hum < s.hum[0] - 2 || r.hum > s.hum[1] + 2) add(1, 'hum', `Humidity is ${Math.round(r.hum)}%, outside ${s.hum[0]} to ${s.hum[1]}%.`, r.hum < s.hum[0] ? 'Check the water dish and humid hide.' : 'Increase ventilation.');
    if (r.day && s.uvi && r.uvi < s.uvi[0] - .15) add(1, 'uv', `UV index is ${f(r.uvi)}, below ${s.uvi[0]} at the basking spot.`, 'Lamps fade before they go dark. Check its age, distance and mesh.');
    return o.sort((a, b) => b.level - a.level);
  }
  /** Weight change between the last two weighings, scaled to 30 days. A flag for a vet visit, not a diagnosis. */
  function growth(w) {
    const a = [...w].sort((x, y) => x.ts - y.ts); if (a.length < 2) return null;
    const l = a[a.length - 1], p = a[a.length - 2], pct = (l.g - p.g) / p.g * 100; return { pct, days: Math.round((l.ts - p.ts) / 864e5), flag: pct <= -10 };
  }
  const due = (last, every, now) => Math.ceil((last + every * 864e5 - now) / 864e5);
  function demand(rows) { const c = k => { const m = {}; rows.forEach(r => [].concat(r[k] || []).forEach(v => m[v] = (m[v] || 0) + 1)); return Object.entries(m).sort((a, b) => b[1] - a[1]); }; return { total: rows.length, segment: c('segment'), species: c('species'), features: c('features'), country: c('country'), units: rows.reduce((s, r) => s + (+r.count || 0), 0) }; }
  const email = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  return { SPECIES, HABITATS, LABELS, WEIGHT, sp, simulate, alarms, growth, due, demand, email, isDay, UV };
});
