/* The fourteen water parameters: how each is measured, its range and why it matters. Ranges are general hobby starting points. */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.PARAMS = make(); })(typeof self !== 'undefined' ? self : this, function () {
  const NOAA = 'https://oceanservice.noaa.gov/facts/whysalty.html', IFAS = 'https://ask.ifas.ufl.edu/publication/FA031';
  // how: live = continuous sensor in the planned kit, later = possible add-on, test = chemical test kit
  const P = [
    { id: 'temp', n: 'Temperature', u: '°C', how: 'live', d: 1, why: 'Temperature sets how fast animals use oxygen and food. Sudden change stresses them.' },
    { id: 'sal', n: 'Salinity', u: 'ppt', how: 'live', d: 1, why: 'Evaporation removes water and leaves salt behind, so salinity climbs when the level falls.', src: ['NOAA: Why is the ocean salty?', NOAA] },
    { id: 'ph', n: 'pH', u: '', how: 'live', d: 2, r: { marine: [7.9, 8.4], fresh: [6.5, 8] }, why: 'pH dips at night and rises by day. It also changes how toxic ammonia is.', src: ['UF/IFAS FA031', IFAS] },
    { id: 'level', n: 'Water level', u: 'cm', how: 'live', d: 1, r: { marine: [-3, 3], fresh: [-3, 3] }, why: 'The earliest sign of evaporation or a leak. It moves before salinity does.' },
    { id: 'o2', n: 'Dissolved oxygen', u: 'mg/L', how: 'later', d: 1, r: { marine: [5, 9], fresh: [5, 10] }, why: 'Warm water holds less oxygen. Watch it overnight, when plants stop producing it.' },
    { id: 'orp', n: 'ORP', u: 'mV', how: 'later', d: 0, r: { marine: [250, 425], fresh: [200, 400] }, why: 'A slow, indirect signal of organic load. Follow the trend, not the number.' },
    { id: 'turb', n: 'Turbidity', u: 'NTU', how: 'later', d: 1, r: { marine: [0, 5], fresh: [0, 5] }, why: 'Cloudy water can mean stirred sand, a bacterial bloom or a filter problem.' },
    { id: 'flow', n: 'Flow', u: 'L/h', how: 'later', d: 0, r: null, why: 'A falling flow rate is often the first sign of a clogged pump. The right rate depends on your tank.' },
    { id: 'nh3', n: 'Ammonia', u: 'mg/L', how: 'test', d: 2, r: { marine: [0, .05], fresh: [0, .05] }, why: 'The main waste of fish. Its un-ionized form does harm above about 0.05 mg/L.', src: ['UF/IFAS FA031', IFAS] },
    { id: 'no2', n: 'Nitrite', u: 'mg/L', how: 'test', d: 2, r: { marine: [0, .1], fresh: [0, .1] }, why: 'Filter bacteria turn ammonia into nitrite. It can be toxic from 0.10 mg/L.', src: ['UF/IFAS FA031', IFAS] },
    { id: 'no3', n: 'Nitrate', u: 'mg/L', how: 'test', d: 0, r: { marine: [0, 20], fresh: [0, 40] }, why: 'The end product of a working filter. Water changes and plants remove it.' },
    { id: 'alk', n: 'Alkalinity', u: 'dKH', how: 'test', d: 1, r: { marine: [7, 11], fresh: [3, 12] }, why: 'The buffer that keeps pH steady. When it runs low, pH can fall suddenly.', src: ['UF/IFAS FA031', IFAS] },
    { id: 'ca', n: 'Calcium', u: 'mg/L', how: 'test', d: 0, r: { marine: [380, 450], fresh: null }, why: 'Corals and shelled animals build skeletons from it.' },
    { id: 'mg', n: 'Magnesium', u: 'mg/L', how: 'test', d: 0, r: { marine: [1250, 1400], fresh: null }, why: 'Helps keep calcium and alkalinity available in seawater.' }
  ];
  const HOW = { live: 'Continuous sensor', later: 'Possible add-on', test: 'Test kit' }, by = id => P.find(p => p.id === id);
  const range = (p, water, L) => p.id === 'temp' ? L.temp : p.id === 'sal' ? L.sal : p.r ? p.r[water] : null;
  const inside = (v, r) => !r || v >= r[0] - 1e-9 && v <= r[1] + 1e-9;
  /** Share of the last 24 h that each live reading stayed in range, minus a penalty for fast swings and for a forecast that leaves the range. Shows its parts. */
  function stability(hist, water, L, fc) {
    const parts = P.filter(p => p.how === 'live').map(p => { const r = range(p, water, L); if (!r) return null; const v = hist.map(h => h[p.id]), ok = v.filter(x => inside(x, r)).length / v.length, w = r[1] - r[0], swing = (Math.max(...v) - Math.min(...v)) / w; return { id: p.id, n: p.n, ok, swing, score: Math.round(100 * ok * (1 - Math.min(.5, Math.max(0, swing - .5) / 2)) * (p.id === 'sal' && fc && fc.hours ? .5 + Math.min(.4, fc.hours / 48) : 1)) }; }).filter(Boolean);
    return { score: parts.length ? Math.min(...parts.map(p => p.score)) : null, parts };
  }
  /** What moved most, late half compared with early half. */
  function changes(hist, water, L) { const m = a => a.reduce((x, y) => x + y, 0) / a.length, h = hist.length >> 1; return P.filter(p => p.how === 'live').map(p => { const a = m(hist.slice(0, h).map(x => x[p.id])), b = m(hist.slice(h).map(x => x[p.id])), r = range(p, water, L) || [0, 1]; return { p, d: b - a, rel: Math.abs(b - a) / (r[1] - r[0]) }; }).sort((a, b) => b.rel - a.rel); }
  return { P, HOW, by, range, inside, stability, changes };
});
