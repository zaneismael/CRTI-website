/* Turns what a camera model reports into something the goggles may show.
   NO MODEL EXISTS YET. The only camera is practiceEyes(), which reads the answers out of the drawn sea.
   A real model runs in the pod and sends one message per frame through hardware.js:
     hello must include  "vision":{"model":"name and version"}
     {"v":1,"t":"see","f":412,"o":[{"b":[0.52,0.44,0.20,0.12],"c":[["Pterois volitans",0.81],["Pterois miles",0.12]]}]}
       f  frame number. It must rise, so a frozen camera counts as lost.
       b  box: centre x, centre y, width, height, as fractions of the picture from its top left.
       c  up to 5 guesses, scientific name and probability. Together they add up to 1 or less.
     Send a frame with an empty list when nothing is there. Silence means the camera is lost, not that the water is empty.
     Aim for 8 to 10 frames a second. A line may be at most 2000 characters.
   No warning on the display never means an animal is safe. */
import { SPECIES, NAME_FROM, confidence } from './knowledge.js';

/* name: how sure, on average. margin: lead over the next guess. agree: share of frames with the same top guess.
   These are starting values. Set them again from labelled footage once there is a model. */
export const SEE = { name: NAME_FROM / 100, margin: .2, agree: .7, frames: 5, over: .5, window: 12, warn: .3, warnFrames: 3, gone: .7, lost: 1.5, most: 8 };
const BY_LATIN = Object.fromEntries(Object.entries(SPECIES).filter(([, s]) => s.latin).map(([k, s]) => [s.latin.toLowerCase(), k]));
/* Venomous groups to keep away from, even when the exact species is unsure or has no entry in the library */
export const VENOMOUS = ['pterois', 'synanceia', 'scorpaenopsis', 'hapalochlaena', 'chironex', 'conus'];
export const keyOf = (label) => { const k = String(label).trim().toLowerCase(); return Object.hasOwn(BY_LATIN, k) ? BY_LATIN[k] : null; };
const venomous = (label) => VENOMOUS.includes(label.split(' ')[0]) || !!SPECIES[keyOf(label)]?.danger;
const num = (x, a, b) => typeof x === 'number' && x >= a && x <= b;

/* One "see" message, checked. A bad object is dropped. A bad message gives null. */
export function parseSee(m) {
  if (!Number.isSafeInteger(m.f) || m.f < 0 || !Array.isArray(m.o)) return null; const o = [];
  for (const x of m.o.slice(0, SEE.most)) {
    if (!x || !Array.isArray(x.b) || x.b.length !== 4 || !x.b.every((n) => num(n, 0, 1)) || !x.b[2] || !x.b[3] || !Array.isArray(x.c) || !x.c.length || x.c.length > 5) continue;
    if (!x.c.every((g) => Array.isArray(g) && typeof g[0] === 'string' && g[0].trim() && g[0].length <= 60 && num(g[1], 0, 1))) continue;
    const c = x.c.map(([l, p]) => [l.trim().toLowerCase(), p]);
    if (new Set(c.map((g) => g[0])).size !== c.length || c.reduce((s, g) => s + g[1], 0) > 1.02) continue; // scores that are not probabilities would look far too sure
    o.push({ b: [...x.b], c });
  }
  return { t: 'see', f: m.f, o };
}

const overlap = (a, b) => { const w = Math.min(a[0] + a[2] / 2, b[0] + b[2] / 2) - Math.max(a[0] - a[2] / 2, b[0] - b[2] / 2), h = Math.min(a[1] + a[3] / 2, b[1] + b[3] / 2) - Math.max(a[1] - a[3] / 2, b[1] - b[3] / 2); if (w <= 0 || h <= 0) return 0; const i = w * h; return i / (a[2] * a[3] + b[2] * b[3] - i); };

/* Follows each animal from frame to frame, and gives a name only when several frames agree. Times are in seconds. */
export class Vision {
  constructor() { this.nextId = 1; this.reset(); }
  reset() { this.tracks = []; this.frame = -1; this.at = null; }
  take({ f, o }, now) {
    if (f <= this.frame) return; if (this.at !== null && now - this.at > SEE.lost) this.tracks = [];
    this.frame = f; this.at = now; this.tracks = this.tracks.filter((k) => now - k.at <= SEE.gone);
    const pairs = []; for (const k of this.tracks) for (const d of o) { const q = overlap(k.b, d.b); if (q > .15) pairs.push([q, k, d]); }
    const usedK = new Set(), usedD = new Set(); pairs.sort((a, b) => b[0] - a[0]);
    for (const [, k, d] of pairs) if (!usedK.has(k) && !usedD.has(d)) { usedK.add(k); usedD.add(d); k.b = d.b; k.at = now; k.seen.push(d.c); if (k.seen.length > SEE.window) k.seen.shift(); }
    for (const d of o) if (!usedD.has(d)) this.tracks.push({ id: this.nextId++, b: d.b, at: now, from: now, seen: [d.c] });
  }
  state(now) { return this.at === null ? 'off' : now - this.at > SEE.lost ? 'lost' : 'on'; }
  judge(k) {
    const n = k.seen.length, sum = {}, tops = {}; for (const c of k.seen) { let top = c[0]; for (const g of c) { sum[g[0]] = (sum[g[0]] || 0) + g[1]; if (g[1] > top[1]) top = g; } tops[top[0]] = (tops[top[0]] || 0) + 1; }
    const rank = Object.entries(sum).map(([l, s]) => [l, s / n]).sort((a, b) => b[1] - a[1]), [label, p] = rank[0], key = keyOf(label);
    const sure = !!key && n >= SEE.frames && k.at - k.from >= SEE.over && p >= SEE.name && p - (rank[1]?.[1] || 0) >= SEE.margin && (tops[label] || 0) / n >= SEE.agree;
    const warn = n >= SEE.warnFrames && rank.reduce((s, [l, q]) => s + (venomous(l) ? q : 0), 0) >= SEE.warn;
    return { id: k.id, box: k.b, key: sure ? key : null, sure, warn, pc: Math.floor(p * 100 + 1e-6) };
  }
  read(now) { return this.state(now) === 'on' ? this.tracks.filter((k) => now - k.at <= SEE.gone).map((k) => this.judge(k)) : []; }
  get(id, now) { return this.read(now).find((x) => x.id === id) || null; }
  /* the animal nearest the middle of the view */
  centre(now) { const far = (x) => Math.hypot(x.box[0] - .5, x.box[1] - .5); return this.read(now).filter((x) => far(x) < .32).sort((a, b) => far(a) - far(b))[0] || null; }
}
export const label = (x) => x.sure ? SPECIES[x.key].name : 'Not certain';
export const WARNING = 'May be venomous. Keep your distance.';

/* The pretend camera. It knows every answer already, so it proves the wiring and says nothing about accuracy. */
const METRES = { turtle: 1.2, manta: 3.4, shark: 1.6, tang: .5, clown: .3, lion: .6, remora: .6, school: 1.6 }, ALIKE = { turtle: 'Eretmochelys imbricata', manta: 'Mobula birostris', shark: 'Carcharhinus amblyrhynchos', tang: 'Acanthurus coeruleus', clown: 'Amphiprion percula', lion: 'Pterois miles', remora: 'Remora remora' };
export function practiceEyes(sea, { every = .125 } = {}) {
  let f = 0, due = 0;
  return (now, aspect) => {
    const cam = sea.st.cam; if (now < due || !cam) return null; due = now + every; const o = [];
    for (const l of sea.life) { if (l.off) continue; // hidden animals are not seen
      const m = l.pos.distanceTo(cam.position), q = sea.project(l.pos); if (m > 19 || !q || q.x < 0 || q.x > 1 || q.y < 0 || q.y > 1) continue;
      const h = Math.min(1, METRES[l.key] / (2 * m * Math.tan(34 * Math.PI / 180))), p = confidence(l.key, m, Math.min(1, Math.hypot(q.x - .5, q.y - .5) * 2)) / 100;
      o.push({ m, b: [q.x, q.y, Math.min(1, h / aspect), h], c: SPECIES[l.key].unknown ? [['unknown fish', p]] : [[SPECIES[l.key].latin, p], [ALIKE[l.key], (1 - p) * .6]] });
    }
    o.sort((a, b) => a.m - b.m); return JSON.stringify({ v: 1, t: 'see', f: f++, o: o.slice(0, SEE.most).map(({ b, c }) => ({ b: b.map((x) => +x.toFixed(4)), c: c.map(([l, p]) => [l, +p.toFixed(3)]) })) });
  };
}
