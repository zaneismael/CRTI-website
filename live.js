/* live.js: two live panels shared by REMORA, DRACO and the Citadel Raven app.
   LIVEG draws several readings on one time line, each in its own lane with its own scale and its normal range.
   LIVECAM is the microscope's live view. The camera opens when the view is opened and closes when it is left. There is no switch to forget. */
(() => {
'use strict';
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches, esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
if (typeof document !== 'undefined') document.head.append(Object.assign(document.createElement('style'), { textContent: `.lg{position:relative;border-radius:16px;padding:16px 16px 12px;background:radial-gradient(120% 90% at 100% 0,#12333d,#08141a 60%);border:1px solid #ffffff1f;color:#eaf4f6;display:grid;gap:10px;min-width:0}.lg header{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:15px;color:#b3c6cb}.lg header b{color:#fff;font-size:18px;font-weight:600}.lg .lg-l{display:grid;gap:2px}.lg .lg-r{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:0 12px;font-size:15px}.lg .lg-r span{color:#c3d3d7}.lg .lg-r span i{font-style:normal;color:#93a8ae}.lg .lg-r b{font-size:20px;font-weight:600;font-variant-numeric:tabular-nums}.lg .lg-r b.off{color:#ffc46b}.lg canvas{display:block;width:100%;grid-column:1/-1}.lg footer{display:flex;justify-content:space-between;font-size:14px;color:#93a8ae}
.lv-on{display:inline-flex;align-items:center;gap:8px;font-weight:600;color:#fff}.lv-on::before{content:"";width:10px;height:10px;border-radius:50%;background:#ff5a4d;box-shadow:0 0 0 4px #ff5a4d33}@media(prefers-reduced-motion:no-preference){.lv-on::before{animation:lvp 1.6s ease-in-out infinite}@keyframes lvp{50%{box-shadow:0 0 0 8px #ff5a4d00}}}
.lc{position:relative;border-radius:18px;overflow:hidden;background:#05090b;border:1px solid #ffffff24;color:#fff}.lc canvas{display:block;width:100%;height:clamp(300px,62vw,520px)}.lc .lc-t{position:absolute;inset:14px 14px auto;display:flex;justify-content:space-between;align-items:center;gap:10px}.lc .lc-t>*{background:#05090bcc;border-radius:20px;padding:7px 14px;font-size:15px}.lc .lc-b{position:absolute;inset:auto 14px 14px;display:flex;justify-content:space-between;align-items:end;gap:10px}.lc .lc-b p{margin:0;background:#05090bd9;border-radius:12px;padding:9px 14px;font-size:16px}.lc .lc-o{position:absolute;inset:0;display:grid;place-items:center;font-size:19px;pointer-events:none}` }));
/* lanes: [{n, u, d (decimals), v: numbers oldest to newest, rg: [low, high] or null, w: how much it breathes, c: colour}] */
function graph(el, lanes, o = {}) {
  let raf = 0, last = 0, hover = -1; const H = o.h || 54, wob = (L, i, t) => (L.w || 0) * (Math.sin(i * .5 + t * .6) * .5 + Math.sin(i * .21 - t * .35) * .35 + Math.sin(i * 1.3 + t) * .15);
  el.innerHTML = `<div class="lg" role="group" aria-label="${esc(o.title || 'Live readings')}"><header><b>${esc(o.title || 'Live readings')}</b><span class="lv-on">Live</span></header><div class="lg-l">${lanes.map((L, i) => `<div class="lg-r"><span>${esc(L.n)}${L.rg ? ` <i>normal ${L.rg[0]} to ${L.rg[1]}</i>` : ''}</span><b data-lv="${i}"></b><canvas height="${H}" data-lc="${i}" style="height:${H}px" role="img" aria-label="${esc(L.n)} over the last 24 hours"></canvas></div>`).join('')}</div><footer><span>24 hours ago</span><span data-lt>Now</span></footer></div>`;
  const cv = [...el.querySelectorAll('canvas')], out = [...el.querySelectorAll('[data-lv]')], lab = el.querySelector('[data-lt]');
  const paint = t => lanes.forEach((L, k) => {
    const c = cv[k], W = c.clientWidth, dp = Math.min(2, devicePixelRatio || 1); if (!W) return; if (c.width !== Math.round(W * dp)) { c.width = Math.round(W * dp); c.height = H * dp; }
    const g = c.getContext('2d'), N = L.v.length, V = L.v.map((v, i) => v + wob(L, i, t)), rg = L.rg, all = rg ? [...V, ...rg] : V, a = Math.min(...all), b = Math.max(...all), pad = (b - a || 1) * .16, lo = a - pad, hi = b + pad, X = i => 2 + i / (N - 1) * (W - 12), Y = v => 4 + (H - 8) * (1 - (v - lo) / (hi - lo));
    g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, W, H); if (rg) { g.fillStyle = '#ffffff0f'; g.beginPath(); g.roundRect(0, Y(rg[1]), W, Math.max(2, Y(rg[0]) - Y(rg[1])), 5); g.fill(); }
    const path = () => { g.beginPath(); g.moveTo(X(0), Y(V[0])); for (let i = 1; i < N - 1; i++) g.quadraticCurveTo(X(i), Y(V[i]), (X(i) + X(i + 1)) / 2, (Y(V[i]) + Y(V[i + 1])) / 2); g.lineTo(X(N - 1), Y(V[N - 1])); };
    path(); g.lineTo(X(N - 1), H); g.lineTo(X(0), H); g.closePath(); const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, L.c + '3a'); f.addColorStop(1, L.c + '00'); g.fillStyle = f; g.fill();
    g.lineJoin = 'round'; path(); g.strokeStyle = L.c + '33'; g.lineWidth = 7; g.stroke(); path(); g.strokeStyle = L.c; g.lineWidth = 2; g.stroke();
    const j = hover < 0 ? N - 1 : hover, x = X(j), y = Y(V[j]), r = hover < 0 && !still() ? 7 + Math.sin(t * 3) * 2.5 : 7; if (hover >= 0) { g.strokeStyle = '#ffffff66'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.fillStyle = L.c + '44'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
    const v = V[j], s = L.gone ? 'No signal' : v.toFixed(L.d) + (L.u ? ' ' + L.u : ''); if (out[k].textContent !== s) out[k].textContent = s; out[k].classList.toggle('off', !!L.gone || !!rg && (v < rg[0] || v > rg[1]));
  });
  const loop = ts => { if (!el.isConnected || !el.firstChild?.contains(cv[0])) return; if (ts - last > 60 && !document.hidden) { last = ts; paint(ts / 1000); } raf = requestAnimationFrame(loop); };
  const at = e => { const b = cv[0].getBoundingClientRect(), n = lanes[0].v.length - 1; hover = Math.max(0, Math.min(n, Math.round((e.clientX - b.left - 2) / (b.width - 12) * n))); const h = 24 * (1 - hover / n); lab.textContent = h < .2 ? 'Now' : `${h.toFixed(h < 10 ? 1 : 0)} hours ago`; paint(last / 1000); }, off = () => { hover = -1; lab.textContent = 'Now'; paint(last / 1000); };
  const box = el.querySelector('.lg-l'); box.addEventListener('pointermove', at); box.addEventListener('pointerdown', at); box.addEventListener('pointerleave', off); box.addEventListener('pointerup', e => e.pointerType !== 'mouse' && off());
  paint(1); addEventListener('resize', () => el.isConnected && paint(last / 1000 || 1)); if (!still()) raf = requestAnimationFrame(loop); return { paint };
}
window.LIVEG = { mount: graph };

/* ---- the microscope's live view: drawn organisms that swim the way each kind does ---- */
const KINDS = {
  copepod: { z: 1.15, sp: 34, jerk: 1 }, amphi: { z: 1.1, sp: 22 }, ostra: { z: .9, sp: 16 }, roti: { z: .8, sp: 15, spin: 1 }, cili: { z: .75, sp: 30, spin: 1 }, vort: { z: .8, sp: 0 }, nema: { z: 1, sp: 7, wave: 1 }, diatom: { z: .7, sp: 3 }, dino: { z: .6, sp: 18, spin: 1 }, cyano: { z: 1, sp: 1 }, phyto: { z: .6, sp: 5 }, bact: { z: .7, sp: 2 }, hydra: { z: 1, sp: 0, wave: 1 }, plan: { z: 1, sp: 8, wave: 1 }, spring: { z: 1, sp: 12, jerk: 1 }, isopod: { z: 1.05, sp: 9 }, oriba: { z: .8, sp: 5 }, mould: { z: 1, sp: 0 }, gnat: { z: 1, sp: 6, wave: 1 }, grain: { z: .7, sp: 5 }, snakem: { z: .7, sp: 9 }
};
/* rows: [{id, n, g (drawing), role}], what: how many of each, soil: a dry ground instead of water */
function cam(el, rows, o = {}) {
  const D = 1300, t0 = performance.now(), R = (s => () => (s = s * 48271 % 2147483647) / 2147483647)(o.seed || 4177), A = [];
  el.innerHTML = `<div class="lc"><canvas role="img" aria-label="Live view of ${esc(rows.map(r => r.n.toLowerCase()).join(', '))}"></canvas><div class="lc-t"><span class="lc-s" role="status">Opening the camera…</span><span class="lc-c" hidden>00:00</span></div><div class="lc-b"><p class="lc-n" hidden></p></div></div>`;
  const cv = el.querySelector('canvas'), S = el.querySelector('.lc-s'), K = el.querySelector('.lc-c'), N = el.querySelector('.lc-n'); let was = 0, open = 0, sec = -1;
  rows.forEach((r, k) => { const im = new Image(); im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="330" height="330" viewBox="-110 -110 220 220">${r.g}</svg>`); const m = KINDS[r.id] || { z: 1, sp: 6 }; for (let i = 0; i < (r.many || (k ? 2 : 3)); i++) A.push({ im, r, m, x: .15 + R() * .7, y: .15 + R() * .7, a: R() * 6.28, d: .55 + R() * .6, p: R() * 9 }); });
  const specks = Array.from({ length: o.soil ? 260 : 90 }, () => [R(), R(), .5 + R() * 2.4, R()]);
  const draw = now => {
    const W = cv.clientWidth, H = cv.clientHeight, dp = Math.min(2, devicePixelRatio || 1); if (!W) return; if (cv.width !== Math.round(W * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
    const g = cv.getContext('2d'), t = now / 1000, dt = Math.min(.1, was ? t - was : 0), k = still() ? 1 : Math.min(1, (now - t0) / D); was = t; g.setTransform(dp, 0, 0, dp, 0, 0);
    const l = g.createRadialGradient(W * .5, H * .46, 20, W * .5, H * .5, Math.max(W, H) * .7); (o.soil ? [[0, '#a98a64'], [.6, '#6d5238'], [1, '#22180f']] : [[0, '#f2f6e6'], [.55, '#c6d8c4'], [1, '#2c463f']]).forEach(s => l.addColorStop(...s)); g.fillStyle = l; g.fillRect(0, 0, W, H);
    for (const s of specks) { g.fillStyle = o.soil ? (s[3] > .5 ? '#3b2a1b' : '#c2a37c') : '#31483f'; g.globalAlpha = o.soil ? .5 : .1 + s[3] * .18; g.beginPath(); g.arc((s[0] * W + (o.soil ? 0 : Math.sin(t * .2 + s[3] * 9) * 9)), s[1] * H + (o.soil ? 0 : t * 2 * s[3]) % H * .1, s[2] * (o.soil ? 2 : 1), 0, 7); g.fill(); } g.globalAlpha = 1;
    for (const b of A) { const m = b.m, push = m.jerk ? Math.max(.15, Math.sin(t * 1.4 + b.p) ** 9 * 5) : 1, sz = Math.min(W, H) * .44 * m.z * b.d; b.a += Math.sin(t * .5 + b.p) * dt * .5; if (!still()) { b.x += Math.cos(b.a) * m.sp * push * dt / W; b.y += Math.sin(b.a) * m.sp * push * dt / H; } if (b.x < .06 || b.x > .94) { b.a = Math.PI - b.a; b.x = Math.max(.06, Math.min(.94, b.x)); } if (b.y < .1 || b.y > .9) { b.a = -b.a; b.y = Math.max(.1, Math.min(.9, b.y)); }
      g.save(); g.translate(b.x * W, b.y * H); g.rotate(b.a + (m.spin ? Math.sin(t * 2 + b.p) * .25 : 0)); g.scale(1, m.wave ? 1 + Math.sin(t * 2 + b.p) * .1 : 1); g.globalAlpha = b.d < .7 ? .55 : 1; if (b.d < .7) g.filter = 'blur(2px)'; if (!o.soil) g.globalCompositeOperation = 'multiply'; if (b.im.complete && b.im.naturalWidth) g.drawImage(b.im, -sz / 2, -sz / 2, sz, sz); g.restore(); }
    /* the shutter: six blades that draw back */
    const Rm = Math.hypot(W, H) / 2, e = 1 - (1 - k) ** 3; if (e < 1) { g.fillStyle = '#05090b'; g.beginPath(); g.rect(0, 0, W, H); for (let i = 6; i >= 0; i--) { const a = i / 6 * 6.283 + e * 1.1; g.lineTo(W / 2 + Math.cos(a) * Rm * e * 1.15, H / 2 + Math.sin(a) * Rm * e * 1.15); } g.fill('evenodd'); }
    if (k >= 1 && !open) { open = 1; S.textContent = 'Live'; S.className = 'lc-s lv-on'; K.hidden = false; N.hidden = false; N.textContent = `In view: ${rows.map(r => r.n.toLowerCase()).join(', ')}`; }
    const s = Math.floor((now - t0) / 1000); if (open && s !== sec) { sec = s; K.textContent = `${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  };
  const loop = n => { if (!el.isConnected || !el.contains(cv)) return; if (!document.hidden) draw(n); still() ? setTimeout(() => loop(performance.now()), 1000) : requestAnimationFrame(loop); }; loop(performance.now());
  /* leaving the app closes it too */
  const hide = () => { if (document.hidden && el.contains(cv)) { el.innerHTML = '<div class="lc"><canvas aria-hidden="true"></canvas><div class="lc-o">Camera closed</div></div>'; document.removeEventListener('visibilitychange', hide); o.closed?.(); } }; document.addEventListener('visibilitychange', hide);
}
window.LIVECAM = { mount: cam };
})();
