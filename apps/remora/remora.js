/* Remora engine: readings, forecasts, tank-twin benchmarks, matched offers, claim checks. No DOM, no network. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.Remora = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // General hobby ranges for the demonstration. Confirm for your own animals.
  const SPECIES = [
    { id: 'gold', name: 'Fancy goldfish', water: 'fresh', diet: 'omnivore', temp: [18, 23], size: 'large' },
    { id: 'neon', name: 'Neon tetra', water: 'fresh', diet: 'omnivore', temp: [22, 26], size: 'small' },
    { id: 'pleco', name: 'Bristlenose pleco', water: 'fresh', diet: 'herbivore', temp: [22, 27], size: 'medium' },
    { id: 'clown', name: 'Ocellaris clownfish', water: 'marine', diet: 'omnivore', temp: [24, 27], size: 'medium' },
    { id: 'tang', name: 'Yellow tang', water: 'marine', diet: 'herbivore', temp: [24, 27], size: 'large' },
    { id: 'goby', name: 'Watchman goby', water: 'marine', diet: 'carnivore', temp: [24, 27], size: 'medium' },
    { id: 'shark', name: 'Whitespotted bamboo shark', water: 'marine', diet: 'carnivore', temp: [23, 27], size: 'large' },
    { id: 'blacktip', name: 'Blacktip reef shark', water: 'marine', diet: 'carnivore', temp: [22, 26], size: 'large' },
    { id: 'whitetip', name: 'Whitetip reef shark', water: 'marine', diet: 'carnivore', temp: [22, 26], size: 'large' }
  ];
  const LABELS = { measured: 'Measured by hardware', manual: 'Entered by hand', lab: 'Calibrated lab test', ai: 'AI observation', validated: 'Researcher validated' };
  const TRUST = { lab: 1, validated: 1, measured: .9, manual: .6, ai: .3 };
  const sp = id => SPECIES.find(s => s.id === id);

  /** Limits come from the animals in the tank: the overlap of every species' range. */
  function limits(tank) {
    const S = tank.species.map(sp).filter(Boolean), lo = Math.max(...S.map(s => s.temp[0])), hi = Math.min(...S.map(s => s.temp[1]));
    const waters = new Set(S.map(s => s.water));
    return { temp: lo < hi ? [lo, hi] : null, sal: tank.water === 'marine' ? [33, 36] : [0, 1], clash: waters.size > 1 || S.some(s => s.water !== tank.water) ? 'water' : lo >= hi ? 'temp' : null };
  }
  /** Straight-line fit over recent readings: when will it cross a limit? points: [{t(hours), v}] */
  function forecast(points, range) {
    const n = points.length; if (n < 6 || !range) return null;
    const mt = points.reduce((s, p) => s + p.t, 0) / n, mv = points.reduce((s, p) => s + p.v, 0) / n;
    const sxx = points.reduce((s, p) => s + (p.t - mt) ** 2, 0); if (!sxx) return null;
    const b = points.reduce((s, p) => s + (p.t - mt) * (p.v - mv), 0) / sxx, a = mv - b * mt;
    const sd = Math.sqrt(points.reduce((s, p) => s + (p.v - a - b * p.t) ** 2, 0) / Math.max(1, n - 2)), t0 = points[n - 1].t, now = a + b * t0;
    const clear = Math.abs(b) > 2 * sd / Math.sqrt(sxx) && Math.abs(b) > 1e-4; // slope must stand out from noise
    if (points[n - 1].v > range[1] || points[n - 1].v < range[0]) return { now, slope: b, hours: 0, limit: points[n - 1].v > range[1] ? range[1] : range[0] };
    if (!clear) return { now, slope: b, hours: null };
    const lim = b > 0 ? range[1] : range[0], h = (lim - now) / b;
    return { now, slope: b, hours: h > 0 && h <= 48 ? h : null, limit: lim };
  }
  /** Fixed rules decide alarms. No language model is involved. r: latest reading. */
  function alarms(r, L, fc) {
    const out = [], add = (level, id, text, act) => out.push({ level, id, text, act });
    if (r.leak) add(3, 'leak', 'Water detected outside the tank.', 'Check hoses and the stand now.');
    if (Math.abs(r.temp - r.temp2) > .5) add(2, 'probe', `The two temperature probes disagree by ${Math.abs(r.temp - r.temp2).toFixed(1)} °C.`, 'Treat temperature as unknown until you check with a thermometer.');
    else if (L.temp && (r.temp > L.temp[1] || r.temp < L.temp[0])) add(3, 'temp', `Temperature is ${r.temp.toFixed(1)} °C, outside ${L.temp[0]} to ${L.temp[1]} °C.`, 'Check the heater and confirm with a thermometer.');
    if (r.sal > L.sal[1] || r.sal < L.sal[0]) add(3, 'sal', `Salinity is ${r.sal.toFixed(1)} ppt, outside ${L.sal[0]} to ${L.sal[1]} ppt.`, 'Confirm with a refractometer before you correct it.');
    else if (fc && fc.hours) add(1, 'salf', `Salinity is on course to reach ${fc.limit} ppt in about ${Math.max(1, Math.round(fc.hours))} hours.`, r.level < -1 ? 'Water level fell too, so evaporation is likely. Top off with fresh water slowly.' : 'Water level is steady. Confirm with a refractometer.');
    if (r.level < -3) add(2, 'level', `Water level is ${Math.abs(r.level).toFixed(1)} cm below normal.`, 'Look for a leak, then top off.');
    return out.sort((a, b) => b.level - a.level);
  }

  /* ---------- network ---------- */
  function rng(seed) { let x = seed; return () => (x = (x * 48271) % 2147483647) / 2147483647; }
  const band = l => l < 80 ? 'under 80 L' : l < 250 ? '80 to 250 L' : 'over 250 L';
  /** Invented tanks, used to show how the network behaves as it grows. */
  function simulate(n, seed = 11) {
    const r = rng(seed), out = [], w = [.3, .22, .12, .2, .1, .06];
    for (let i = 0; i < n; i++) {
      let p = r(), k = 0; while (p > w[k] && k < 5) p -= w[k++];
      const s = SPECIES[k], g = () => (r() + r() + r() - 1.5) / 1.5;
      out.push({ species: s.id, water: s.water, litres: Math.round(30 + r() ** 2 * 500), temp: +((s.temp[0] + s.temp[1]) / 2 + g() * 1.8).toFixed(1), sal: s.water === 'marine' ? +(34.6 + g() * 1.6).toFixed(1) : +(.2 + r() * .3).toFixed(1), waterChange: Math.round(7 + r() * 21) });
    }
    return out;
  }
  const K = 20; // nothing is shown about a group smaller than this
  const q = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
  function twins(tank, net) {
    return tank.species.map(id => {
      const g = net.filter(t => t.species === id && t.water === tank.water && band(t.litres) === band(tank.litres));
      if (g.length < K) return { id, n: null, need: K };
      const f = k => { const a = g.map(t => t[k]).sort((x, y) => x - y); return { lo: q(a, .1), mid: q(a, .5), hi: q(a, .9) }; };
      return { id, n: g.length, temp: f('temp'), sal: f('sal'), change: f('waterChange') };
    });
  }
  /** How many species-and-size groups are large enough to be useful. */
  function unlocked(net) {
    const m = {}; net.forEach(t => { const k = t.species + band(t.litres); m[k] = (m[k] || 0) + 1; });
    return { open: Object.values(m).filter(n => n >= K).length, all: 18 };
  }

  /* ---------- matched offers ---------- */
  // Invented products. "evidence" is the state of the claim file held by Remora.
  const OFFERS = [
    { id: 'o1', brand: 'Harbour Feeds', name: 'Sinking goldfish pellet', kind: 'food', water: 'fresh', species: ['gold'], diets: ['omnivore'], sizes: ['large'], evidence: 'reviewed', claim: 'Complete daily food for fancy goldfish', bid: 40 },
    { id: 'o2', brand: 'Northlake', name: 'Micro granules', kind: 'food', water: 'fresh', species: ['neon'], diets: ['omnivore'], sizes: ['small'], evidence: 'reviewed', claim: 'Small granules for small mouths', bid: 35 },
    { id: 'o3', brand: 'Tidewell', name: 'Seaweed sheets', kind: 'food', water: 'marine', species: ['tang'], diets: ['herbivore'], sizes: ['large'], evidence: 'reviewed', claim: 'Dried seaweed for grazing fish', bid: 55 },
    { id: 'o4', brand: 'Tidewell', name: 'Marine pellet, medium', kind: 'food', water: 'marine', species: ['clown', 'goby'], diets: ['omnivore', 'carnivore'], sizes: ['medium'], evidence: 'reviewed', claim: 'Sinking pellet for medium marine fish', bid: 30 },
    { id: 'o5', brand: 'LevelBest', name: 'Automatic top-off kit', kind: 'gear', water: 'marine', pattern: 'evaporation', evidence: 'reviewed', claim: 'Replaces evaporated water automatically', bid: 90 },
    { id: 'o6', brand: 'Glowfin', name: 'Super colour flakes', kind: 'food', water: 'marine', species: ['clown', 'tang'], diets: ['omnivore', 'herbivore'], sizes: ['medium', 'large'], evidence: 'missing', claim: 'Cures disease and boosts immunity', bid: 400 }
  ];
  const BANNED = [[/\b(cure|cures|treat|treats|heal|heals|prevents?)\b/i, 'Treatment and prevention claims need regulatory approval, so they are not accepted here.'], [/\b(health|vet(erinarian)?|doctor|government)[- ]?(approved|endorsed|certified)\b/i, 'No one has given that approval. Say what was tested, and by whom.'], [/\b(guarantee[ds]?|miracle|risk[- ]free|safe for all)\b|\b100 ?%/i, 'Absolute promises cannot be proven.'], [/\b(best|number one|#1|superior)\b/i, 'Comparisons need a named test against named products.'], [/\b(immun\w*|boosts?|longer life|lifespan|improves? health)\b/i, 'Health benefits need an attached study on the same species.']];
  function claimCheck(text) { return BANNED.filter(b => b[0].test(text)).map(b => ({ word: text.match(b[0])[0], why: b[1] })); }
  /** Runs on the owner's device. Fit decides; the bid only breaks a tie. Returns reasons for every decision. */
  function match(tank, state, offers = OFFERS) {
    const no = [], ok = [];
    if (!state.consent) return { shown: [], refused: [], blocked: 'consent' };
    if (state.alarm >= 2) return { shown: [], refused: [], blocked: 'alarm' };
    for (const o of offers) {
      const deny = w => no.push({ o, why: w });
      if (o.evidence !== 'reviewed') { deny('Claim evidence is missing'); continue; }
      if (claimCheck(o.claim).length) { deny('Claim is not allowed'); continue; }
      if (o.water !== tank.water) { deny(`Made for ${o.water === 'fresh' ? 'freshwater' : 'marine'} tanks`); continue; }
      if ((state.hidden || []).includes(o.id)) { deny('You hid this'); continue; }
      const why = []; let fit = 0;
      if (o.pattern) { if (o.pattern === 'evaporation' && state.evaporating) { fit = 80; why.push('Your water level keeps falling while salinity rises'); } else { deny('No matching pattern in your tank'); continue; } }
      if (o.species) {
        const s = tank.species.map(sp).filter(x => o.species.includes(x.id) && o.diets.includes(x.diet) && o.sizes.includes(x.size)); if (!s.length) { deny('Not for the species you keep'); continue; }
        fit = 50 + 15 * s.length; why.push('You keep ' + s.map(x => x.name.toLowerCase()).join(' and '));
        if (state.foodDays != null && state.foodDays <= 14) { fit += 25; why.push(`About ${state.foodDays} days of food left`); }
      }
      ok.push({ o, fit, why });
    }
    ok.sort((a, b) => b.fit - a.fit || b.o.bid - a.o.bid);
    return { shown: ok.slice(0, state.cap || 2), refused: no, blocked: null };
  }
  /** What a brand sees: totals only, and nothing below the minimum group. */
  const report = (views, taps) => views < K ? { views: null, taps: null } : { views, taps: taps < 5 ? null : taps };
  const foodDays = (g, d) => g >= 0 && d > 0 ? Math.floor(g / d) : null;
  return { SPECIES, LABELS, TRUST, OFFERS, K, sp, limits, forecast, alarms, simulate, twins, unlocked, band, claimCheck, match, report, foodDays, rng };
});
