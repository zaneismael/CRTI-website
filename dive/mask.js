/* What the diver really sees around the edges: a silicone skirt, a nose pocket, wet glass and the breath going past.
   createMask(canvas) draws over the 3D sea. shape: 'mask' (nose pocket) or 'full' (full-face). */
const TAU = Math.PI * 2;
export const PACE = { in: 4, out: 6 }; // seconds. There is never a hold.
/* 0 empty, 1 full, from a phase of 0 to 1 */
export const lungs = (p) => { const k = PACE.in / (PACE.in + PACE.out), s = (x) => x * x * (3 - 2 * x); return p < k ? s(p / k) : 1 - s((p - k) / (1 - k)); };
export const breathingIn = (p) => p < PACE.in / (PACE.in + PACE.out);
export function createMask(canvas, { calm }) {
  const x = canvas.getContext('2d'), still = document.createElement('canvas'), s = still.getContext('2d'); let W = 0, H = 0, D = 1, shape = '', drawn = ''; const bubbles = [];
  const path = (c, k = 1) => { // the opening, in pixels
    const cx = W / 2, full = shape === 'full', tall = H > W, rx = W * (tall ? .475 : full ? .455 : .47) * k, ry = H * (full ? .475 : .462) * k, cy = H * (full ? .485 : .475), n = full ? 3 : 3.8, nw = Math.min(W * .1, 130), nh = full ? 0 : H * (tall ? .13 : .2); c.beginPath();
    const as = []; for (let i = 0; i < 160; i++) as.push(i / 160 * TAU); for (let u = -1; u <= 1; u += .008) { const a = Math.acos(Math.sign(u) * Math.abs(u) ** (n / 2)); as.push(a, TAU - a); } as.sort((p, q) => p - q);
    for (const a of as) { const co = Math.cos(a), si = Math.sin(a); let px = Math.sign(co) * Math.abs(co) ** (2 / n) * rx, py = Math.sign(si) * Math.abs(si) ** (2 / n) * ry; if (py > 0) { py -= nh * k * Math.exp(-((px / nw) ** 2)) * Math.min(1, py / ry * 1.1); if (!full) py -= ry * .06 * (Math.abs(px) / rx) ** 3; else px *= 1 - .16 * (py / ry) ** 2; } else if (!full) py += ry * .05 * Math.exp(-((px / (nw * 1.6)) ** 2)); c.lineTo(cx + px, cy + py); } c.closePath(); };
  function paint() {
    const full = shape === 'full'; s.setTransform(D, 0, 0, D, 0, 0); s.clearRect(0, 0, W, H);
    // silicone
    const g = s.createLinearGradient(0, 0, 0, H); g.addColorStop(0, full ? '#1c2321' : '#151b20'); g.addColorStop(.35, '#080b0e'); g.addColorStop(1, '#030507'); s.fillStyle = g; s.fillRect(0, 0, W, H);
    s.save(); s.globalAlpha = .5; let q = 7; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < W * H / 900; i++) { s.fillStyle = rnd() > .5 ? 'rgba(160,190,200,.05)' : 'rgba(0,0,0,.35)'; s.fillRect(rnd() * W, rnd() * H, 1.4, 1.4); } s.restore();
    for (const [k, a, w] of [[1.115, .05, 10], [1.082, .1, 5], [1.05, .06, 12]]) { path(s, k); s.lineWidth = w; s.strokeStyle = `rgba(150,190,205,${a})`; s.stroke(); }
    if (!full) { const cx = W / 2, cy = H * .955, r = Math.min(W * .1, 130); const n = s.createRadialGradient(cx - r * .25, cy - H * .13, 4, cx, cy, r * 1.7); n.addColorStop(0, 'rgba(120,150,162,.34)'); n.addColorStop(.4, 'rgba(48,62,70,.3)'); n.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = n; s.fillRect(cx - r * 2, H * .62, r * 4, H * .38); s.strokeStyle = 'rgba(0,0,0,.6)'; s.lineWidth = 3; for (let i = 0; i < 4; i++) { s.beginPath(); s.ellipse(cx, cy + 6 + i * 11, r * (.55 + i * .07), 9, 0, Math.PI * 1.1, Math.PI * 1.9); s.stroke(); } }
    // cut the opening, then shade its edge
    s.globalCompositeOperation = 'destination-out'; s.fillStyle = '#000'; path(s); s.fill(); s.globalCompositeOperation = 'source-over';
    s.save(); path(s); s.clip(); for (let i = 0; i < 26; i++) { path(s); s.lineWidth = 120 * (1 - i / 26) ** 1.5 + 6; s.strokeStyle = `rgba(0,6,9,${(.022 + i * .0032).toFixed(3)})`; s.stroke(); }
    // glass: colour fringe, soft reflections, mist in the corners
    s.globalCompositeOperation = 'screen'; path(s, .985); s.lineWidth = 2.5; s.strokeStyle = 'rgba(80,220,255,.28)'; s.stroke(); path(s, .979); s.lineWidth = 1.6; s.strokeStyle = 'rgba(255,120,190,.13)'; s.stroke();
    for (const [a, b, w, o] of [[.1, .3, .085, .075], [.235, .43, .02, .06], [.72, .9, .05, .045]]) { const f = s.createLinearGradient(0, 0, 0, H); f.addColorStop(0, `rgba(205,245,255,${o})`); f.addColorStop(.75, 'rgba(205,245,255,0)'); s.fillStyle = f; s.beginPath(); s.moveTo(W * b, 0); s.lineTo(W * (b + w), 0); s.lineTo(W * (a + w * .7), H); s.lineTo(W * a, H); s.fill(); }
    for (const [px, py] of [[.05, .9], [.95, .9]]) { const f = s.createRadialGradient(W * px, H * py, 0, W * px, H * py, H * .34); f.addColorStop(0, 'rgba(200,228,235,.17)'); f.addColorStop(1, 'rgba(200,228,235,0)'); s.fillStyle = f; s.fillRect(0, 0, W, H); }
    s.globalCompositeOperation = 'source-over'; // water drops on the inside of the glass
    for (let i = 0; i < 20; i++) { const side = rnd() > .5 ? 1 : -1, px = W * (.5 + side * (.27 + rnd() * .17)), py = H * (.56 + rnd() * .33), r = 1.6 + rnd() ** 2 * 6; const d = s.createRadialGradient(px - r * .3, py + r * .4, 0, px, py, r); d.addColorStop(0, 'rgba(220,250,255,.38)'); d.addColorStop(.7, 'rgba(90,170,190,.13)'); d.addColorStop(1, 'rgba(0,20,28,.4)'); s.fillStyle = d; s.beginPath(); s.ellipse(px, py, r, r * 1.15, 0, 0, TAU); s.fill(); s.fillStyle = 'rgba(255,255,255,.75)'; s.fillRect(px - r * .4, py - r * .5, r * .28, r * .28); }
    s.restore();
    // the hard inner lip and its light
    path(s, 1.004); s.lineWidth = 7; s.strokeStyle = '#020405'; s.stroke(); const l = s.createLinearGradient(0, 0, 0, H); l.addColorStop(0, 'rgba(190,236,246,.7)'); l.addColorStop(.3, 'rgba(120,170,182,.18)'); l.addColorStop(.75, 'rgba(120,170,182,.05)'); l.addColorStop(1, 'rgba(150,205,218,.4)'); path(s, 1.011); s.lineWidth = 1.8; s.strokeStyle = l; s.stroke(); path(s, 1.024); s.lineWidth = 2; s.strokeStyle = full ? 'rgba(135,150,135,.6)' : 'rgba(200,158,92,.62)'; s.stroke();
    if (full) for (const k of [-1, 1]) { const px = W / 2 + k * W * .487; s.fillStyle = '#29312d'; s.strokeStyle = '#59655c'; s.lineWidth = 2; s.beginPath(); s.roundRect(px - 16, H * .4, 32, H * .17, 6); s.fill(); s.stroke(); }
  }
  return { draw(dt, out, kind) {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const want = kind === 'navy' ? 'full' : 'mask'; if (w !== W || h !== H || want !== shape) { W = w; H = h; shape = want; D = Math.min(2, devicePixelRatio || 1); for (const c of [canvas, still]) { c.width = W * D; c.height = H * D; } paint(); }
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); path(x); x.save(); x.clip();
    if (out && !calm && Math.random() < dt * 26) for (const k of [-1, 1]) if (Math.random() > .35) bubbles.push({ x: W / 2 + k * (W * .17 + Math.random() * W * .1), y: H * 1.02, r: 2.5 + Math.random() ** 2.4 * H * .034, k, p: Math.random() * 9, v: .5 + Math.random() * .5 });
    for (let i = bubbles.length; i--;) { const b = bubbles[i]; b.p += dt * 5; b.y -= dt * H * b.v * (.75 + b.r / 60); b.x += b.k * dt * W * .05 + Math.sin(b.p) * dt * 34; b.r *= 1 + dt * .25; if (b.y < -40) { bubbles.splice(i, 1); continue; } const r = b.r, e = 1 + Math.sin(b.p * 1.3) * .13, g = x.createRadialGradient(b.x, b.y, r * .3, b.x, b.y, r); g.addColorStop(0, 'rgba(190,245,255,.03)'); g.addColorStop(.75, 'rgba(190,245,255,.12)'); g.addColorStop(.93, 'rgba(225,252,255,.62)'); g.addColorStop(1, 'rgba(225,252,255,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(b.x, b.y, r * e, r / e, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.ellipse(b.x - r * .35, b.y - r * .42, r * .17, r * .1, -.7, 0, TAU); x.fill(); }
    x.restore(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(still, 0, 0);
  } };
}
/* The breathing trace: the diver's own breath as a line, the pace to follow as a soft band, and a light that grows and shrinks. */
export function createTrace(canvas) {
  const x = canvas.getContext('2d'), h = []; let last = 0;
  return { push(t, me, guide) { h.push([t, me, guide]); while (h.length && t - h[0][0] > 14) h.shift(); }, draw(t, { col = '#7ff0ff', guide = true } = {}) {
    if (t - last < .03) return; last = t; const D = 2, W = canvas.clientWidth, H = canvas.clientHeight; if (!W) return; if (canvas.width !== W * D) { canvas.width = W * D; canvas.height = H * D; } x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); if (h.length < 2) return; const X = (a) => W - 6 - (t - a) / 14 * (W - 6), Y = (v) => H - 5 - v * (H - 10);
    if (guide) { x.beginPath(); h.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[2])) : x.moveTo(X(p[0]), Y(p[2]))); x.strokeStyle = 'rgba(255,214,140,.42)'; x.lineWidth = 7; x.lineJoin = 'round'; x.stroke(); }
    x.beginPath(); h.forEach((p, i) => i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))); x.strokeStyle = col; x.lineWidth = 2; x.shadowColor = col; x.shadowBlur = 7; x.stroke(); x.shadowBlur = 0; const e = h.at(-1); x.fillStyle = '#fff'; x.beginPath(); x.arc(X(e[0]), Y(e[1]), 3, 0, TAU); x.fill(); } };
}
