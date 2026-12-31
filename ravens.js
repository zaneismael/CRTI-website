/* ravens.js: the raven globe, the picture of The Citadel. The website and the Citadel Raven app both load this one file, so they always show the same thing.
   Ravens fly from places in the world to the Citadel Raven on the crown, and back. Places are invented until real members join. Needs armillary.js.
   RAVENS.mount(el, { places, focus, base }) -> { fly controls }. base is the path to the site's root, such as '../'. */
window.RAVENS = (() => {
'use strict';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, TOP = [0, 2.42, 0];
/* ---------- ravens ---------- */
function raven(g, x, y, a, s, f, k) {
  const left = Math.cos(a) < 0, lift = Math.max(-.7, Math.min(.7, Math.atan2(Math.sin(a), Math.abs(Math.cos(a)) + .25)));
  g.save(); g.translate(x, y); g.scale(left ? -s : s, s); g.rotate(lift); g.globalAlpha = k; g.lineJoin = 'round';
  const wing = (o, w) => { const q = new Path2D(); q.moveTo(8 + o, -1); q.bezierCurveTo(7 + o, -9 * w, 2 + o, -17 * w, -5 + o, -23 * w); q.lineTo(-6 + o, -18 * w); q.lineTo(-10 + o, -20 * w); q.lineTo(-10 + o, -15 * w); q.lineTo(-14 + o, -15.5 * w); q.lineTo(-13 + o, -10.5 * w); q.lineTo(-16 + o, -9 * w); q.quadraticCurveTo(-11 + o, -3 * w, -7 + o, 2); q.closePath(); return q; };
  const body = new Path2D('M-26-3L-27 0L-26 3L-11 3.6Q0 7 9 3.4Q12 2.6 14.5 1.6L22 1.4Q19-1.6 15.4-2.4Q12.500-5.800 8-3.800Q-2-4-12-1Z'), P = [wing(4, f * .85 + .1), body, wing(0, f)];
  g.lineWidth = 2.6; g.strokeStyle = '#f3cf8c'; g.shadowColor = '#e2b769'; g.shadowBlur = 8; P.forEach(q => g.stroke(q)); g.shadowBlur = 0; g.fillStyle = '#0b0d11'; P.forEach(q => g.fill(q)); g.fillStyle = '#f3cf8c'; g.beginPath(); g.arc(12.6, -1.4, .9, 0, 7); g.fill(); g.restore();
}
/* mount(el, places) -> { api, fly(list), home(), mark }. fly: [{ id, out }]; out means from the Citadel to that place */
function mount(el, opt) {
  const base = opt.base || '', MARK = base + 'img/citadel-raven.svg';
  let L = [], places = opt.places, F = null, auto = null, n = 0;
  const add = (id, out, wait = 0) => L.push({ id, out, t0: performance.now() + wait, d: 2600 });
  const api = window.ARMILLARY(el, { places, arcs: [], focus: opt.focus, tex: base + 'tex/', zoom: el.clientHeight < 400 ? 1.6 : el.clientHeight < 520 ? 1.36 : 1.17, onPick: opt.onPick, onFrame: f => { F = f; paint(); } });
  const cv = document.createElement('canvas'); cv.className = 'gt-fly'; cv.setAttribute('aria-hidden', 'true'); const g = cv.getContext('2d');
  const mark = document.createElement('button'); mark.type = 'button'; mark.className = 'gt-mark'; mark.setAttribute('aria-label', 'Citadel Raven'); mark.innerHTML = `<img src="${MARK}" alt="">`; el.append(cv, mark);
  function paint() {
    const { W, H, p, at } = F, z = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * z) || cv.height !== Math.round(H * z)) { cv.width = Math.round(W * z); cv.height = Math.round(H * z); }
    g.setTransform(z, 0, 0, z, 0, 0); g.clearRect(0, 0, W, H); const m = p(TOP); mark.style.transform = `translate(${m[0].toFixed(1)}px,${m[1].toFixed(1)}px) translate(-50%,-50%)`;
    const now = performance.now(); L = L.filter(q => calm || now < q.t0 + q.d); const S = Math.max(1.05, Math.min(1.9, H / 460));
    for (const q of L) {
      const c = places.find(v => v.id === q.id); if (!c) continue; let t = calm ? .55 : (now - q.t0) / q.d; if (t < 0) continue;
      const a = at(c.lon, c.lat, 1.03), o = at(c.lon, c.lat, 2.1), b = [o[0] * .8, Math.max(o[1], .2) + 1, o[2] * .8 + .5];
      const pos = u => { const w = 1 - u; return [0, 1, 2].map(i => w * w * a[i] + 2 * w * u * b[i] + u * u * TOP[i]); }, hid = v => v[2] < .1 && Math.hypot(v[0], v[1]) < 1.02;
      const e = t * t * (3 - 2 * t), u = q.out ? 1 - e : e, dir = q.out ? -1 : 1; g.lineWidth = 1.6;
      for (let i = 0; i < 22; i++) { const u1 = u - dir * i * .02, u2 = u1 - dir * .02; if (Math.min(u1, u2) < 0 || Math.max(u1, u2) > 1) break; const v = pos(u1); if (hid(v)) continue; const A = p(v), B = p(pos(u2)); g.globalAlpha = (1 - i / 22) * .75; g.strokeStyle = q.out ? '#6fe6f0' : '#f0c983'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
      const v = pos(u); if (hid(v)) continue; const A = p(v), B = p(pos(Math.max(0, Math.min(1, u + dir * .02)))), B0 = p(pos(Math.max(0, Math.min(1, u - dir * .02))));
      raven(g, A[0], A[1], Math.atan2(B[1] - B0[1], B[0] - B0[0]), S, calm ? .8 : Math.sin(now / 95 + q.t0) * .75 + .2, Math.min(1, t * 8, (1 - t) * 8));
    }
    g.globalAlpha = 1;
  }
  const step = () => { if (document.hidden || !places.length) return; add(places[(n * 7 + 3) % places.length].id, n % 3 === 2); n++; };
  const o = {
    api, mark, add, idle(on) { clearInterval(auto); auto = null; if (calm) { L = []; if (on) places.slice(0, 5).forEach(q => add(q.id)); api.set({}); return; } if (on) { step(); auto = setInterval(step, 620); } },
    set(P, focus) { places = P; if (calm) L = P.map(q => ({ id: q.id, t0: 0, d: 1 })); api.set({ places: P, focus }); }, clear() { L = []; }
  };
  return o;
}

const WORLD = [['oak', -79.4, 43.7, 'gold'], ['van', -123.1, 49.3, 'aqua'], ['nyc', -74, 40.7, 'aqua'], ['bog', -74.1, 4.7, 'green'], ['rio', -43.2, -22.9, 'aqua'], ['lon', -.1, 51.5, 'gold'], ['mad', -3.7, 40.4, 'aqua'], ['acc', -.2, 5.6, 'green'], ['amm', 36, 31.9, 'green'], ['cpt', 18.4, -33.9, 'aqua'], ['dxb', 55.3, 25.2, 'ivory'], ['mum', 72.9, 19.1, 'green'], ['sin', 103.8, 1.35, 'aqua'], ['tky', 139.7, 35.7, 'aqua'], ['syd', 151.2, -33.9, 'gold'], ['osl', 10.7, 59.9, 'ivory']].map(p => ({ id: p[0], lon: p[1], lat: p[2], tone: p[3], name: '' }));
document.head.append(Object.assign(document.createElement('style'), { textContent: `.gt-fly{position:absolute;inset:0;width:100%!important;height:100%!important;pointer-events:none!important;z-index:1}.armil .ar-l{z-index:2}
.pro .gt-mark,.gt-mark{position:absolute;left:0;top:0;z-index:3;width:78px;height:78px;min-height:0;padding:5px;border:0;border-radius:50%;background:#0a0d11;display:block;cursor:pointer;box-shadow:0 0 34px #e2b76966}.gt-mark img{width:100%;height:100%;display:block}.gt-mark:hover{box-shadow:0 0 48px #e2b769bb}.gt-mark.hit{animation:gt-hit .9s ease-out}@keyframes gt-hit{30%{box-shadow:0 0 0 18px #e2b76933,0 0 70px #f4dcae}}
` }));
return { mount, WORLD };
})();
