/* globeband.js — the ravens crossing the world, directly above Join The Citadel.
   Invented places until real members join. Uses ARMILLARY. */
(() => {
  const P = [
    ['tor', -79.4, 43.7, 'Oakville', 'CRTI', 'gold'], ['van', -123.1, 49.3, 'Vancouver', 'Reef keeper', 'aqua'],
    ['nyc', -74, 40.7, 'New York', 'Public aquarium', 'aqua'], ['bog', -74.1, 4.7, 'Bogotá', 'Dart frog breeder', 'green'],
    ['rio', -43.2, -22.9, 'Rio de Janeiro', 'Dive school', 'aqua'], ['lon', -0.1, 51.5, 'London', 'Exotics vet', 'gold'],
    ['mad', -3.7, 40.4, 'Madrid', 'Marine laboratory', 'aqua'], ['acc', -0.2, 5.6, 'Accra', 'Fish farm', 'green'],
    ['amm', 36, 31.9, 'Amman', 'Herpetology student', 'green'], ['cpt', 18.4, -33.9, 'Cape Town', 'Shark researcher', 'aqua'],
    ['dxb', 55.3, 25.2, 'Dubai', 'Aquarium engineer', 'ivory'], ['mum', 72.9, 19.1, 'Mumbai', 'Reptile keeper', 'green'],
    ['sin', 103.8, 1.35, 'Singapore', 'Breeder', 'aqua'], ['tky', 139.7, 35.7, 'Tokyo', 'Koi keeper', 'aqua'],
    ['syd', 151.2, -33.9, 'Sydney', 'Dive supervisor', 'gold'], ['osl', 10.7, 59.9, 'Oslo', 'Cold-water diver', 'ivory']
  ].map(p => ({ id: p[0], lon: p[1], lat: p[2], name: p[3], sub: p[4], tone: p[5] }));
  const PAIRS = [
    ['tor', 'syd'], ['lon', 'cpt'], ['tky', 'van'], ['amm', 'mad'], ['rio', 'acc'], ['sin', 'mum'],
    ['tor', 'lon'], ['nyc', 'bog'], ['osl', 'tky'], ['dxb', 'sin'], ['cpt', 'syd'], ['van', 'nyc'],
    ['mad', 'acc'], ['bog', 'rio'], ['mum', 'dxb'], ['tor', 'osl']
  ];
  let api = null, tick = null, k = 0;
  const html = () => `<section class="gb" id="gb"><div class="w gb-w">
<div class="gb-t"><span class="gb-k">The Citadel</span><h2>Ravens carry what you choose, and nothing else.</h2>
<p>A keeper in one country asks a question. Somewhere else, a vet, a researcher or someone keeping the same animal has already answered it. The Citadel is how those two find each other, and the record of it comes back to both.</p>
<ul class="gb-l"><li><b>You decide what travels.</b> Nothing leaves your device until you send it.</li><li><b>Matched on what people know</b>, not on who paid to be seen.</li><li><b>Every product joins the same network</b>, from a home tank to a public aquarium.</li></ul>
<p class="gb-r"><a class="btn go" href="#join">Join The Citadel</a><a class="btn" href="#network">See how a match happens</a></p>
<p class="s mut">Drag the globe. The places on it are invented until real members join.</p></div>
<div class="gb-g" id="gbg"></div></div></section>`;
  const after = () => {
    const el = document.getElementById('gbg'); if (!el || !window.ARMILLARY) return;
    clearInterval(tick); k = 0;
    const set = () => PAIRS.slice(0, 4).map((_, i) => PAIRS[(k + i * 3) % PAIRS.length]).map(p => [p[0], p[1], 'gold']);
    api = ARMILLARY(el, { places: P, arcs: set(), focus: 'tor', tex: 'tex/', onPick: id => { const p = P.find(x => x.id === id); if (p) api.set({ places: P.map(q => ({ ...q, label: q.id === id })), focus: id, arcs: set() }); } });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      clearInterval(tick); tick = null;
      if (e.isIntersecting) tick = setInterval(() => { k = (k + 1) % PAIRS.length; api && api.set({ arcs: set() }); }, 2600);
    }), { threshold: 0.2 });
    io.observe(el);
  };
  document.head.append(Object.assign(document.createElement('style'), {
    textContent: `.gb{padding:clamp(28px,3.4vw,52px) 0 0}
.gb-w{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.92fr);gap:clamp(22px,3vw,48px);align-items:center}
.gb-t{display:grid;gap:12px;align-content:center}
.gb-k{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#d6af6a}
.gb-t h2{margin:0;font-size:clamp(26px,3.2vw,40px);line-height:1.05;max-width:16em}
.gb-t p{margin:0;color:#b9bec5;max-width:36em}
.gb-l{list-style:none;margin:4px 0 0;padding:0;display:grid;gap:8px}
.gb-l li{padding-left:16px;position:relative;color:#b9bec5;font-size:15.5px}
.gb-l li::before{content:'';position:absolute;left:0;top:.62em;width:6px;height:6px;border-radius:50%;background:#d6af6a}
.gb-l b{color:#eef1f4;font-weight:600}
.gb-r{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0 0}
.gb-g{min-height:clamp(340px,38vw,500px);position:relative}
@media(max-width:860px){.gb-w{grid-template-columns:minmax(0,1fr)}.gb-g{min-height:330px;order:-1}.gb-r .btn{flex:1 1 auto;text-align:center}}`
  }));
  window.GLOBEBAND = { html, after };
})();
