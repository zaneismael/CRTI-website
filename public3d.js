/* 3D for REMORA for Public Aquariums: "hall" is the exhibit with its life support plant, "gear" is one sensor beside its home version.
   kit3d.js mounts both. Sizes are a design sketch, about 2.4 m to one unit in the hall and 0.5 m to one unit in gear. */
import * as THREE from './dive/three.module.min.js';
import { shark, manta, tang, chromisGeo, swimMat, rand, clamp } from './dive/models.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), G = () => new THREE.Group(), PI = Math.PI, DS = THREE.DoubleSide;
const std = (color, roughness = .5, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !m.transparent; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z), cyl = (a, b, h, m, x, y, z, n = 40) => mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z);
const COL = { ok: '#1fc4d8', warn: '#ffc04d', bad: '#ff5b45', off: '#3a454c' };
const steel = () => std('#aeb9bf', .32, .85), dark = () => std('#171d22', .5, .3), gold = () => std('#d0a865', .3, .85), clear = (c = '#cfeef5', opacity = .2) => std(c, .06, 0, { transparent: true, opacity, side: DS, depthWrite: false });
const led = () => std('#0b1a1e', .4, 0, { emissive: COL.ok, emissiveIntensity: .95 });
const paintTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const screen = (w, h) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: paintTex(512, 320, (x, W, H) => { x.fillStyle = '#06171d'; x.fillRect(0, 0, W, H); x.fillStyle = '#e2b769'; x.font = '600 44px Georgia,serif'; x.fillText('REMORA', 28, 62); x.strokeStyle = '#4fe3f2'; x.lineWidth = 6; for (let k = 0; k < 3; k++) { x.beginPath(); for (let i = 0; i <= 60; i++) x.lineTo(28 + i * 7.6, 130 + k * 68 + Math.sin(i * .35 + k * 2) * 14); x.stroke(); } }), toneMapped: false }));
const fit = (o, len) => { const b = new THREE.Box3().setFromObject(o), s = b.getSize(V()), k = len / Math.max(s.x, s.y, s.z), g = G(); o.scale.multiplyScalar(k); g.add(o); return g; };

/* ---------- the exhibit and its plant ---------- */
export function hall(T) {
  const root = G(), S = { ex: 'ocean', sc: 'normal' }, R = rand(77), view = { c: V(1, 1.5, 0), r: 5 }, pins = [], L = {};
  const pvc = std('#6f7f88', .45, .1), pvc2 = std('#3f6f7c', .42, .1), conc = std('#30383d', .85), wet = clear('#2f9fb8', .26);
  root.add(mesh(new THREE.BoxGeometry(12.4, .16, 6.4), std('#1a2025', .8, .1), .9, -.08, 0));
  /* exhibit */
  const X = G(); X.position.x = -2.2; root.add(X); const ell = (r, h, m, y, a = 2.7, b = 1.9, open = false) => { const o = mesh(new THREE.CylinderGeometry(r, r, h, 96, 1, open), m, 0, y, 0); o.scale.set(a, 1, b); X.add(o); return o; };
  ell(1.03, .3, conc, .15); ell(1, 2.9, clear('#d5f2f8', .1), 1.75, 2.7, 1.9, true); const water = ell(.985, 2.62, wet, 1.62); water.material.side = THREE.BackSide; const top = mesh(new THREE.CircleGeometry(.985, 96).rotateX(-PI / 2), clear('#8fe3f0', .32), 0, 2.93, 0); top.scale.set(2.7, 1, 1.9); X.add(top);
  const rim = mesh(new THREE.TorusGeometry(1.01, .035, 12, 120).rotateX(PI / 2), steel(), 0, 3.2, 0); rim.scale.set(2.7, 1.2, 1.9); X.add(rim); const sand = ell(.98, .1, std('#cdbb93', 1), .34);
  const rock = (x, z, r, h) => { const g = new THREE.SphereGeometry(r, 26, 18), p = g.attributes.position, o = R() * 9; for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i), n = 1 + Math.sin(v.x * 7 + o) * Math.sin(v.y * 8 + o) * .16 + Math.sin(v.z * 15 + v.y * 11) * .06; p.setXYZ(i, v.x * n, v.y * n * h, v.z * n); } g.computeVertexNormals(); X.add(mesh(g, std('#64706c', .95), x, .4, z)); }; rock(-1.4, -.7, .62, 1.3); rock(-.6, -1, .5, 1.8); rock(1.2, -.8, .6, .9); rock(1.7, .1, .34, .8);
  /* animals, by exhibit */
  const swim = []; const add = (o, ex, a, b, y, sp, ph, face = 0) => { X.add(o); swim.push({ o, ex, a, b, y, sp, ph, face }); };
  const take = f => { const r = f(T); return r.isObject3D ? r : r.root || r.g || r.group; };
  try { for (const [a, b, y, sp, ph, n] of [[1.9, 1.15, 1.9, .2, 0, 1.5], [1.55, .85, 1.25, .17, 2.4, 1.25], [2, 1.2, 2.45, .22, 4.3, 1.1]]) add(fit(take(shark), n), 'ocean', a, b, y, sp, ph); add(fit(take(manta), 1.15), 'ocean', 1.4, .9, 2.2, -.15, 1); for (let i = 0; i < 9; i++) add(fit(take(tang), .26), 'reef quar', .7 + R() * 1.2, .4 + R() * .75, .8 + R() * 1.7, (R() > .5 ? 1 : -1) * (.2 + R() * .16), R() * 6.28); } catch (e) { console.warn('hall animals', e); }
  const N = 130, sg = chromisGeo(), school = new THREE.InstancedMesh(sg, std('#a9dbe4', .35, .45), N), sd = Array.from({ length: N }, () => [R() * .9 - .45, R() * .5 - .25, R() * .6 - .3, R() * 6]); sg.computeBoundingBox(); const sl = sg.boundingBox.getSize(V()); const sk = .15 / Math.max(sl.x, sl.y, sl.z); school.frustumCulled = false; X.add(school); const D = new THREE.Object3D();
  for (const x of [-1.2, 1.2]) { const l = new THREE.PointLight('#c9f4ff', 9, 7, 1.6); l.position.set(x, 3.5, .7); X.add(l); }
  /* visitors, for scale */
  for (const [x, z, h] of [[-3.2, 2.55, .72], [-2.75, 2.7, .7], [-2.95, 2.95, .46], [-.4, 2.6, .74]]) { const g = G(), m = std('#8a7f6c', .9); g.add(mesh(new THREE.CapsuleGeometry(h * .13, h * .5, 6, 14), m, 0, h * .42, 0), mesh(new THREE.SphereGeometry(h * .095, 16, 12), m, 0, h * .9, 0)); g.position.set(x, 0, z); root.add(g); }
  /* plant */
  const tubes = [], pipe = (pts, r, m = pvc) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .08); root.add(mesh(new THREE.TubeGeometry(c, 140, r, 18), m)); return c; };
  const run = (pts, r, m) => { const c = pipe(pts, r, m), len = c.getLength(), n = Math.max(3, Math.round(len / .55)); for (let i = 0; i < n; i++) { const b = mesh(new THREE.TorusGeometry(r * 1.06, r * .12, 8, 24), std('#0b1a1e', .4, 0, { emissive: COL.ok, emissiveIntensity: .8 })); root.add(b); tubes.push({ b, c, u: i / n, len }); } };
  run([[.25, .55, .5], [.7, .55, .7], [1.1, .32, 1.3], [1.6, .32, 1.3]], .11, pvc2); run([[2.75, .32, 1.3], [3.1, .32, 1.1], [3.1, .32, .2], [3.1, .32, -.45], [1.7, .32, -.45]], .11, pvc2); run([[3.1, .32, -.45], [4.3, .32, -.45]], .11, pvc2);
  run([[1.7, 1.75, -1.35], [3, 1.75, -1.35], [4.3, 1.75, -1.35], [5.3, 1.75, -1.35]], .1); run([[5.3, .45, -.9], [5.3, .45, .1], [5.3, .45, 1], [4.7, .45, 1.35]], .1); run([[3.95, .6, 1.35], [3.6, .7, 1.1], [3.6, 1.6, .75], [3.6, 3.05, .4], [2.6, 3.5, .2], [.9, 3.5, 0], [0, 3.4, 0], [-.4, 3, 0]], .1);
  const spin = []; for (const [i, x] of [[0, 1.85], [1, 2.5]]) { const g = G(), rot = cyl(.05, .05, .1, led(), 0, .32, .34, 20); rot.rotation.x = PI / 2; const body = cyl(.17, .17, .5, std(i ? '#28536b' : '#28536b', .4, .4), 0, .32, .02); body.rotation.x = PI / 2; g.add(body, box(.4, .08, .62, conc, 0, .05, 0), cyl(.21, .21, .16, steel(), 0, .32, -.28).rotateX(PI / 2), rot); g.position.set(x, 0, 1.3); root.add(g); spin.push(rot); }
  for (const x of [1.75, 2.95, 4.15]) { const g = G(), m = std('#c9d3d3', .55, .05); g.add(cyl(.48, .48, .95, m, 0, .75, 0), mesh(new THREE.SphereGeometry(.48, 40, 20, 0, PI * 2, 0, PI / 2), m, 0, 1.22, 0), cyl(.4, .46, .28, conc, 0, .14, 0), mesh(new THREE.TorusGeometry(.485, .018, 8, 60).rotateX(PI / 2), steel(), 0, 1.05, 0)); g.children[1].scale.y = .62; g.position.set(x, 0, -1.35); root.add(g); }
  const sk1 = G(); sk1.add(cyl(.36, .36, 1.9, clear('#bfeef5', .24), 0, 1.15, 0), cyl(.33, .33, 1.25, clear('#2f9fb8', .34), 0, .85, 0), cyl(.4, .4, .2, conc, 0, .1, 0), cyl(.2, .36, .34, clear('#e9fbff', .3), 0, 2.27, 0), cyl(.26, .26, .3, clear('#e9fbff', .3), 0, 2.58, 0)); const foamM = std('#f4fbff', .9, 0, { emissive: '#8fe3f0', emissiveIntensity: .1 }); const foam = cyl(.31, .31, .34, foamM, 0, 1.64, 0); sk1.add(foam); sk1.position.set(5.6, 0, -1.2); root.add(sk1);
  for (let i = 0; i < 12; i++) root.add(box(.04, .72, .42, i % 2 ? steel() : std('#8d9aa1', .35, .8), 4.05 + i * .055, .46, 1.35)); root.add(box(.8, .08, .5, conc, 4.35, .05, 1.35)); root.add(box(.5, 1.2, .4, std('#3c4a78', .5, .2), 5.75, .6, 1.4));
  /* sensors: gold bodies, one light each */
  const sens = (k, x, y, z, make) => { const g = G(), l = led(); make(g, l); g.position.set(x, y, z); root.add(g); L[k] = l; pins.push([k, V(x, y, z).add(g.userData.pin || V(0, .3, 0))]); return g; };
  sens('cell', 1.6, 1.55, .25, (g, l) => { g.add(box(1.15, .8, .05, std('#e7ebe9', .6), 0, 0, 0), box(.05, 1.5, .05, steel(), -.5, -.8, -.03), box(.05, 1.5, .05, steel(), .5, -.8, -.03)); for (let i = 0; i < 5; i++) { const x = -.42 + i * .21; g.add(cyl(.062, .062, .3, clear('#9fe6f2', .5), x, -.14, .1), cyl(.028, .028, .34, gold(), x, .1, .1), cyl(.04, .04, .07, dark(), x, .29, .1)); } g.add(cyl(.018, .018, 1, pvc2, 0, -.32, .1).rotateZ(PI / 2), box(.1, .04, .03, l, .46, .33, .04)); g.userData.pin = V(0, .56, .1); });
  sens('flow', 3.6, 2.3, .58, (g, l) => { g.rotation.x = -.24; g.add(cyl(.155, .155, .34, gold(), 0, 0, 0), box(.2, .24, .12, dark(), 0, 0, .2), box(.12, .05, .02, l, 0, .05, .268)); g.userData.pin = V(.28, 0, .3); });
  sens('press', 2.35, 1.86, -1.35, (g, l) => { for (const x of [-.12, .12]) g.add(cyl(.035, .035, .16, steel(), x, .06, 0), cyl(.075, .075, .15, gold(), x, .2, 0)); g.add(cyl(.045, .045, .02, l, -.12, .285, 0), box(.24, .03, .03, dark(), 0, .13, 0)); g.userData.pin = V(0, .48, 0); });
  sens('level', -2.9, 3.75, -1.1, (g, l) => { g.add(cyl(.09, .09, .16, gold(), 0, .06, 0), cyl(.05, .13, .2, steel(), 0, -.12, 0), mesh(new THREE.TorusGeometry(.092, .014, 8, 30).rotateX(PI / 2), l, 0, .06, 0), box(.05, .05, .85, steel(), 0, .12, -.42), box(.05, .6, .05, steel(), 0, -.18, -.82)); g.userData.pin = V(0, .42, 0); });
  sens('cam', -4.35, 2.5, 1.02, (g, l) => { const c = cyl(.085, .085, .26, gold(), 0, 0, 0); c.rotation.z = PI / 2; const e = cyl(.06, .07, .03, l, .15, 0, 0); e.rotation.z = PI / 2; g.add(c, e, cyl(.02, .02, .75, steel(), 0, .42, 0)); g.rotation.y = .5; g.userData.pin = V(-.05, .4, .25); });
  sens('leak', 3.2, .035, 2.05, (g, l) => { const c = new THREE.CatmullRomCurve3([V(-2, 0, 0), V(-1, 0, .16), V(0, 0, 0), V(1, 0, .16), V(2.4, 0, 0), V(3, 0, -.5), V(3.15, 0, -2)]); g.add(mesh(new THREE.TubeGeometry(c, 120, .028, 8), l)); g.userData.pin = V(-.3, .2, .2); });
  sens('hub', 6.35, .95, .25, (g, l) => { g.add(box(.3, 1.9, .95, std('#20282e', .45, .4), 0, 0, 0), box(.02, 1.74, .8, gold(), -.155, 0, 0), box(.02, 1.7, .76, dark(), -.162, 0, 0)); const s = screen(.62, .4); s.rotation.y = -PI / 2; s.position.set(-.176, .42, 0); g.add(s, box(.02, .05, .3, l, -.176, .08, 0)); g.userData.pin = V(-.1, 1.15, 0); });
  /* readings travelling from every sensor to the gateway, where the AI listens */
  const feed = [], hub = V(6.2, 1.5, .25); for (const [k, p] of pins) { if (k === 'hub') continue; const c = new THREE.CatmullRomCurve3([p.clone(), V(p.x * .6 + hub.x * .4, 4.15, p.z * .5), V(hub.x - .5, 3.6, .25), hub]); const m = new THREE.MeshBasicMaterial({ color: COL.ok, transparent: true, opacity: .28, depthWrite: false }), l = mesh(new THREE.TubeGeometry(c, 70, .012, 6), m); l.castShadow = l.receiveShadow = false; root.add(l); const d = new THREE.MeshBasicMaterial({ color: COL.ok }); for (let i = 0; i < 4; i++) { const b = mesh(new THREE.SphereGeometry(.05, 12, 8), d); b.castShadow = false; root.add(b); feed.push({ b, c, u: i / 4 }); } L['f' + k] = { m, d }; }
  let flow = 1, surf = 0;
  const HOT = { pump: { flow: 'bad', cell: 'warn' }, ozone: { cell: 'bad' }, filter: { press: 'warn' }, probe: { cell: 'warn' }, animal: { cam: 'warn' }, normal: {} }, TINT = { ocean: '#2f9fb8', reef: '#3fc4cf', cold: '#2f7f78', quar: '#6fb3bd' };
  return { root, S, view, pins, waits: () => [], set(o) { Object.assign(S, o); wet.color.set(TINT[S.ex]); swim.forEach(f => f.o.visible = f.ex.split(' ').includes(S.ex)); school.visible = S.ex !== 'quar'; for (const k in L) { const c = COL[HOT[S.sc]?.[k.replace(/^f(?=cell|flow|press|level|cam|leak)/, '')] || 'ok'], f = L[k].m; f ? (f.color.set(c), f.opacity = c === COL.ok ? .28 : .8, L[k].d.color.set(c)) : L[k].emissive.set(c); } foamM.emissive.set(S.sc === 'ozone' ? '#b08bff' : '#8fe3f0'); foamM.emissiveIntensity = S.sc === 'ozone' ? 1.1 : .1; },
    tick(t, dt) {
      flow += ((S.sc === 'pump' ? .5 : 1) - flow) * Math.min(1, dt * 1.6); surf += ((S.sc === 'animal' ? 1 : 0) - surf) * Math.min(1, dt * .7);
      for (const p of tubes) { p.u = (p.u + dt * .75 * flow / p.len) % 1; p.b.position.copy(p.c.getPointAt(p.u)); p.b.quaternion.setFromUnitVectors(V(0, 0, 1), p.c.getTangentAt(p.u)); p.b.material.emissive.set(S.sc === 'pump' ? COL.warn : COL.ok); }
      for (const p of feed) { p.u = (p.u + dt * .22) % 1; p.b.position.copy(p.c.getPointAt(p.u)); }
      spin.forEach((r, i) => { const on = !(S.sc === 'pump' && !i); r.rotation.y = t * (on ? 9 : 0); r.material.emissive.set(on ? COL.ok : COL.bad); }); foam.scale.y = 1 + Math.sin(t * 1.7) * .06;
      for (const f of swim) { if (!f.o.visible) continue; const a = f.ph + t * f.sp * (1 - surf * .45), y = f.y + Math.sin(t * .4 + f.ph) * .1; f.o.position.set(Math.cos(a) * f.a, y + (2.62 - y) * surf * .85, Math.sin(a) * f.b); const dx = -Math.sin(a) * f.a * Math.sign(f.sp), dz = Math.cos(a) * f.b * Math.sign(f.sp); f.o.rotation.y = Math.atan2(-dz, dx) + f.face; }
      if (school.visible) { const c = t * .24; sd.forEach((q, i) => { const a = c + q[0] * .7, rr = 1 + q[2] * .5; D.position.set(Math.cos(a) * 1.7 * rr, 1.95 + q[1] + Math.sin(t + q[3]) * .05 + surf * .6, Math.sin(a) * 1.05 * rr); D.rotation.set(0, Math.atan2(-Math.cos(a) * 1.05, -Math.sin(a) * 1.7), 0); D.scale.setScalar(sk); D.updateMatrix(); school.setMatrixAt(i, D.matrix); }); school.instanceMatrix.needsUpdate = true; }
    } };
}

/* ---------- SPORA: the dish, its lid and the heated base. One unit is about 90 mm across, so 1 unit here is 9 cm. ---------- */
export function dish(T) {
  const root = G(), S = { st: 'grow', open: 0 }, R = rand(31), view = { c: V(0, .34, 0), r: 1.75 }, pins = [];
  const glass = new THREE.MeshPhysicalMaterial({ color: '#eefaff', roughness: .03, transparent: true, opacity: .13, clearcoat: 1, depthWrite: false, side: 2 }), agar = new THREE.MeshPhysicalMaterial({ color: '#e2b04a', roughness: .16, clearcoat: .8, clearcoatRoughness: .08, emissive: '#7a4a10', emissiveIntensity: .22 });
  root.add(cyl(2.4, 2.45, .07, std('#141a1f', .7, .2), 0, -.035, 0, 80));
  /* heated base, with its own screen */
  const base = G(); base.add(cyl(.82, .86, .34, std('#20272d', .5, .5), 0, .17, 0, 72), cyl(.84, .84, .03, gold(), 0, .345, 0, 72), cyl(.78, .78, .02, std('#0c1216', .35, .6), 0, .36, 0, 72)); const sc = screen(.34, .2); sc.rotation.x = -.42; sc.position.set(0, .3, .76); base.add(sc, box(.4, .26, .03, dark(), 0, .3, .745)); root.add(base);
  /* the dish */
  const d = G(); d.position.y = .37; root.add(d);
  d.add(cyl(.7, .7, .02, std('#223038', .4, .3), 0, .01, 0, 72), cyl(.69, .69, .09, glass, 0, .07, 0, 72));
  const jelly = cyl(.665, .665, .055, agar, 0, .055, 0, 72); d.add(jelly);
  /* colonies, as little domes that grow */
  const COL = []; for (let i = 0; i < 74; i++) { const a = R() * 6.3, rr = Math.sqrt(R()) * .58, bad = i > 67, m = new THREE.MeshPhysicalMaterial({ color: bad ? '#6f9d58' : ['#f6efdf', '#efe2c4', '#fbf6ea'][i % 3], roughness: bad ? .8 : .28, clearcoat: bad ? 0 : .7, clearcoatRoughness: .2 }); const o = mesh(new THREE.SphereGeometry(.034 + (i * 37 % 11) * .003, 28, 18), m, Math.cos(a) * rr, .082, Math.sin(a) * rr); o.scale.y = .55; if (!bad && i % 3 === 0) { const h = mesh(new THREE.SphereGeometry(.052, 28, 12), new THREE.MeshPhysicalMaterial({ color: '#fff7e2', roughness: .3, transparent: true, opacity: .34 })); h.scale.y = .42; o.add(h); } d.add(o); COL.push({ o, bad, t: R(), s: .5 + R() * .9 }); }
  /* the lid: a lens-free imager looking straight down, and a light above it */
  const lid = G(); lid.position.y = .37; root.add(lid);
  { const wall = new THREE.Mesh(new THREE.CylinderGeometry(.725, .725, .1, 96, 1, true), glass), top = new THREE.Mesh(new THREE.CircleGeometry(.725, 96).rotateX(-PI / 2), glass); wall.position.y = .19; top.position.y = .24; const rim = mesh(new THREE.TorusGeometry(.725, .013, 12, 120).rotateX(PI / 2), gold(), 0, .24, 0); lid.add(wall, top, rim); for (const a of [0, PI / 2]) { const b = box(1.44, .022, .05, std('#1d252b', .35, .5), 0, .262, 0); b.rotation.y = a + PI / 4; lid.add(b); } lid.add(cyl(.17, .185, .06, std('#1d252b', .35, .5), 0, .285, 0, 64), cyl(.176, .176, .012, gold(), 0, .312, 0, 64), cyl(.09, .09, .03, std('#05080a', .05, .3), 0, .325, 0, 48)); }
  const ring = mesh(new THREE.TorusGeometry(.2, .009, 12, 96).rotateX(PI / 2), led(), 0, .262, 0); lid.add(ring);
  /* gas and power lines */
  const line = (pts, c, r = .028) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); root.add(mesh(new THREE.TubeGeometry(cv, 60, r, 10), std(c, .6, .1))); return cv; };
  line([[-.8, .18, .1], [-1.4, .22, .3], [-2.1, .1, .5]], '#4a6f7c'); line([[.8, .12, -.1], [1.5, .14, -.4], [2.2, .06, -.6]], '#333c43');
  const sens = (k, p, make) => { const g = G(), l = led(); make(g, l); g.position.set(...p); root.add(g); pins.push([k, V(p[0], p[1] + .16, p[2])]); return l; };
  const L = {};
  L.img = ring; L.gas = sens('gas', [-.95, .5, .62], (g, l) => { g.add(cyl(.07, .07, .3, gold(), 0, 0, 0), cyl(.05, .05, .05, l, 0, .17, 0), cyl(.03, .03, .55, std('#4a6f7c', .6), 0, -.3, 0)); });
  L.tmp = sens('tmp', [.95, .42, .5], (g, l) => { g.add(box(.17, .22, .07, gold(), 0, 0, 0), box(.1, .05, .02, l, 0, .07, .046), cyl(.02, .02, .5, steel(), 0, -.3, 0)); });
  const T0 = { grow: 1, cont: 1, dry: 1, cold: 1 };
  return { root, S, view, pins, waits: () => [], set(o) { Object.assign(S, o); const bad = S.st === 'cont'; COL.forEach(c => { c.o.visible = !c.bad || bad; }); lid.position.y = .37 + (S.open ? .55 : 0); agar.color.set(S.st === 'dry' ? '#d9b558' : '#e9c96a'); const c = COL_C[S.st] || COL.ok; ring.material.emissive.set(c); for (const k in L) if (L[k].material) L[k].material.emissive.set(c); },
    tick(t) { const k = S.st === 'cold' ? .25 : S.st === 'dry' ? .5 : 1, g = Math.min(1, (t * .05 * k + .45) % 1.6); COL.forEach(c => { const v = Math.max(.06, Math.min(1, (g - c.t * .5) * c.s * 1.6)); c.o.scale.set(v, v * .55, v); }); ring.material.emissiveIntensity = .7 + Math.sin(t * 2.4) * .25; } };
}
const COL_C = { grow: COL.ok, cont: COL.bad, dry: COL.warn, cold: COL.warn };

/* ---------- the smart microscope: stage, objectives, camera head and screen. About 1 unit = 9 cm. ---------- */
export function scope(T) {
  const root = G(), S = { st: 'grow' }, view = { c: V(0, .95, 0), r: 3 }, pins = [], L = {};
  root.add(cyl(2.3, 2.35, .07, std('#141a1f', .7, .2), 0, -.035, 0, 80));
  /* foot and arm */
  const foot = G(); foot.add(cyl(1, 1.05, .2, std('#20272d', .5, .45), 0, .1, 0, 64), cyl(.98, .98, .02, gold(), 0, .205, 0, 64)); root.add(foot);
  const arm = G(); arm.add(box(.34, 1.5, .4, std('#262e35', .45, .45), 0, .95, -.55), box(.36, .06, .42, gold(), 0, 1.68, -.55)); root.add(arm);
  const sc = screen(.52, .33); sc.rotation.x = -.5; sc.position.set(0, .9, .62); root.add(sc, box(.6, .4, .05, dark(), 0, .88, .6), box(.2, .06, .14, std('#2b3842', .5, .4), 0, .64, .6));
  /* stage with a slide on it */
  const stg = G(); stg.position.y = .78; root.add(stg);
  stg.add(box(1.25, .07, .95, std('#2b3842', .45, .4), 0, 0, 0), box(.1, .05, .95, gold(), -.52, .05, 0), box(.1, .05, .95, gold(), .52, .05, 0));
  const slide = box(.72, .02, .3, clear('#dff2f7', .55), .05, .06, 0); stg.add(slide, box(.17, .02, .17, std('#9fd6c8', .4, 0, { transparent: true, opacity: .8 }), .05, .072, 0));
  const kn = cyl(.13, .13, .12, std('#3a454c', .4, .6), -.72, .72, -.1, 28); kn.rotation.z = PI / 2; root.add(kn);
  /* turret and objectives */
  const tur = G(); tur.position.set(0, 1.28, 0); root.add(tur);
  tur.add(cyl(.33, .3, .14, std('#262e35', .4, .6), 0, 0, 0, 40));
  const OBJ = []; for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283, g = G(); g.add(cyl(.065, .085, .3, gold(), 0, -.2, 0, 24), cyl(.05, .05, .04, clear('#cfeef5', .5), 0, -.36, 0, 24), mesh(new THREE.TorusGeometry(.07, .012, 8, 24).rotateX(PI / 2), std(['#7fd0ff', '#ffd08a', '#a9efb2', '#ff9a86'][i], .3, .4), 0, -.1, 0)); g.position.set(Math.cos(a) * .19, 0, Math.sin(a) * .19); tur.add(g); OBJ.push(g); }
  /* camera head */
  const head = G(); head.position.set(0, 1.72, -.12); root.add(head);
  head.add(cyl(.26, .26, .42, std('#20272d', .4, .55), 0, .2, 0, 40), cyl(.28, .28, .04, gold(), 0, .4, 0, 40), box(.3, .22, .3, std('#262e35', .45, .5), 0, .5, 0));
  const ring = mesh(new THREE.TorusGeometry(.3, .018, 10, 60).rotateX(PI / 2), led(), 0, .02, 0); head.add(ring);
  /* light under the stage */
  const lamp = cyl(.14, .1, .1, std('#0b1a1e', .4, 0, { emissive: '#dff6ff', emissiveIntensity: 2 }), 0, .56, 0, 28); root.add(lamp); const pl = new THREE.PointLight('#dff6ff', 4, 3, 2); pl.position.set(0, .66, 0); root.add(pl);
  L.cam = ring; L.stage = sens2('stage', [.85, .84, .45], root, pins); L.gas = sens2('env', [-.9, .3, .6], root, pins);
  return { root, S, view, pins, waits: () => [], set(o) { Object.assign(S, o); const c = COL_C[S.st] || COL.ok; ring.material.emissive.set(c); for (const k in L) if (L[k] && L[k].material) L[k].material.emissive.set(c); },
    tick(t) { tur.rotation.y = Math.sin(t * .25) * .35; ring.material.emissiveIntensity = .7 + Math.sin(t * 2.2) * .25; stg.position.x = Math.sin(t * .4) * .06; pl.intensity = 3.4 + Math.sin(t * 3) * .5; } };
}
function sens2(k, p, root, pins) { const g = G(), l = led(); g.add(box(.15, .2, .07, gold(), 0, 0, 0), box(.09, .04, .02, l, 0, .06, .046), cyl(.02, .02, .4, steel(), 0, -.28, 0)); g.position.set(...p); root.add(g); pins.push([k, V(p[0], p[1] + .18, p[2])]); return l; }

/* ---------- one sensor, beside the home part that does the same job ---------- */
export function gear() {
  const root = G(), S = { g: 'cell' }, view = { c: V(.1, .62, 0), r: 1.55 }, P = {}, H = {}, pinB = V(0, 1.4, 0), pinH = V(-1.1, .5, .2); root.add(cyl(1.75, 1.8, .06, std('#182026', .7, .15), 0, -.03, 0, 90));
  const put = (k, big, home, by, hy) => { const a = G(), b = G(); big(a); a.position.x = .3; if (home) { home(b); b.position.set(-1.05, 0, .35); } root.add(a, b); P[k] = [a, by]; H[k] = [b, home ? hy : 0]; };
  const hpipe = (g, r, y, w = 2) => g.add(cyl(r, r, w, std('#5d6f78', .42, .15), 0, y, 0, 60).rotateZ(PI / 2), ...[-1, 1].map(s => cyl(r * 1.35, r * 1.35, .07, std('#4a5a62', .45, .2), s * (w / 2 - .06), y, 0, 60).rotateZ(PI / 2))), pen = (g, x, c) => g.add(cyl(.024, .024, .26, dark(), x, .15, 0, 20), cyl(.018, .012, .06, std(c, .3), x, .02, 0, 20), cyl(.03, .03, .05, gold(), x, .29, 0, 20));
  const rows = x => box(.12, .03, .02, led(), ...x);
  put('cell', g => { g.add(box(1.6, 1.2, .05, std('#e7ebe9', .55), 0, .82, -.05), box(1.64, .05, .1, steel(), 0, 1.43, -.05), box(1.64, .05, .1, steel(), 0, .2, -.05), box(.06, .22, .3, steel(), -.7, .1, -.05), box(.06, .22, .3, steel(), .7, .1, -.05)); for (let i = 0; i < 6; i++) { const x = -.62 + i * .248; g.add(cyl(.085, .085, .42, clear('#9fe6f2', .42), x, .62, .1), cyl(.088, .088, .05, dark(), x, .42, .1), cyl(.095, .095, .06, dark(), x, .84, .1), cyl(.04, .04, .5, gold(), x, .92, .1), cyl(.05, .05, .09, dark(), x, 1.2, .1)); if (i < 5) g.add(cyl(.022, .022, .1, std('#3f6f7c', .4), x + .124, .5, .1, 16).rotateZ(PI / 2)); } g.add(rows([.66, 1.32, 0])); }, g => { pen(g, -.09, '#7fd0ff'); pen(g, 0, '#ffd08a'); pen(g, .09, '#a9efb2'); }, 1.55, .45);
  put('flow', g => { hpipe(g, .3, .62); for (const x of [-.3, .3]) { g.add(cyl(.318, .318, .09, gold(), x, .62, 0, 60).rotateZ(PI / 2), box(.24, .1, .2, dark(), x, .95, 0)); } g.add(box(.36, .3, .16, dark(), 0, 1.22, 0), rows([0, 1.28, .09])); const s = screen(.26, .15); s.position.set(0, 1.19, .082); g.add(s); g.add(box(.05, .1, .05, steel(), 0, 1.02, 0), box(.1, .34, .3, std('#30383d', .85), -.6, .17, 0), box(.1, .34, .3, std('#30383d', .85), .6, .17, 0)); }, null, 1.5);
  put('press', g => { hpipe(g, .24, .4); for (const x of [-.45, .45]) g.add(cyl(.045, .045, .3, steel(), x, .74, 0), cyl(.06, .05, .08, steel(), x, .9, 0, 6), cyl(.13, .13, .26, gold(), x, 1.06, 0), cyl(.05, .05, .1, dark(), x, 1.24, 0), mesh(new THREE.TorusGeometry(.133, .012, 8, 40).rotateX(PI / 2), led(), x, 1.12, 0)); }, null, 1.42);
  put('level', g => { g.add(box(.08, 1.4, .08, steel(), .75, .7, -.2), box(.95, .08, .08, steel(), .3, 1.36, -.2), cyl(.15, .15, .28, gold(), -.12, 1.3, -.05), cyl(.09, .26, .4, steel(), -.12, .96, -.05), mesh(new THREE.TorusGeometry(.153, .014, 8, 40).rotateX(PI / 2), led(), -.12, 1.33, -.05), cyl(.09, .09, .1, dark(), -.12, 1.49, -.05)); for (let i = 0; i < 3; i++) g.add(mesh(new THREE.TorusGeometry(.2 + i * .1, .006, 8, 60).rotateX(PI / 2), std('#0b1a1e', .4, 0, { emissive: '#4fe3f2', emissiveIntensity: 1 }), -.12, .62 - i * .2, -.05)); g.add(cyl(.62, .62, .03, clear('#2f9fb8', .5), -.12, .1, -.05, 60)); }, g => g.add(box(.05, .3, .03, dark(), 0, .16, 0), box(.02, .22, .01, led(), 0, .16, .02)), 1.62, .42);
  put('cam', g => { const c = G(); c.add(cyl(.2, .2, .62, gold(), 0, 0, 0).rotateZ(PI / 2), cyl(.22, .22, .06, steel(), .3, 0, 0).rotateZ(PI / 2), mesh(new THREE.SphereGeometry(.17, 30, 20, 0, PI * 2, 0, PI / 2).rotateZ(-PI / 2), std('#0a1216', .05, .3), .32, 0, 0), cyl(.21, .21, .05, dark(), -.32, 0, 0).rotateZ(PI / 2)); c.add(mesh(new THREE.TorusGeometry(.2, .013, 8, 40).rotateY(PI / 2), led(), .345, 0, 0)); c.position.y = .85; c.rotation.y = -.7; g.add(c, box(.07, .55, .07, steel(), 0, .38, 0), box(.5, .06, .4, steel(), 0, .06, 0)); }, g => g.add(mesh(new THREE.SphereGeometry(.075, 24, 18), dark(), 0, .13, 0), cyl(.03, .03, .02, led(), 0, .13, .075, 24).rotateX(PI / 2), cyl(.06, .07, .05, gold(), 0, .03, 0)), 1.3, .36);
  put('leak', g => { const p = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * PI * 9, r = .3 + i / 90 * .32; p.push(V(Math.cos(a) * r, .05 + (i % 20) * .001, Math.sin(a) * r)); } p.push(V(.75, .1, .3), V(.6, .35, -.1)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 500, .02, 8), led()), box(.42, .5, .16, dark(), .55, .55, -.2), box(.34, .4, .02, gold(), .55, .55, -.11), rows([.55, .7, -.09]), box(.05, .3, .05, steel(), .55, .15, -.2)); }, g => g.add(cyl(.075, .08, .035, dark(), 0, .02, 0), mesh(new THREE.TorusGeometry(.055, .007, 8, 30).rotateX(PI / 2), led(), 0, .04, 0)), 1, .24);
  put('hub', g => { g.add(box(1.05, 1.4, .4, std('#2a343b', .45, .45), 0, .72, -.1), box(.95, 1.3, .03, gold(), 0, .72, .11), box(.92, 1.27, .03, dark(), 0, .72, .118)); const s = screen(.72, .45); s.position.set(0, 1.03, .136); g.add(s); for (let i = 0; i < 8; i++) g.add(box(.08, .2, .05, std(i % 3 ? '#cfd8da' : '#d0a865', .5), -.35 + i * .1, .52, .15), box(.03, .02, .01, led(), -.35 + i * .1, .58, .18)); g.add(box(.7, .16, .06, std('#3a454c', .5, .3), 0, .25, .14)); }, g => { g.add(box(.26, .18, .07, dark(), 0, .11, 0)); const s = screen(.2, .12); s.position.set(0, .115, .037); g.add(s); }, 1.6, .36);
  const pins = [['big', pinB], ['home', pinH]];
  return { root, S, view, get pins() { return H[S.g][1] ? pins : pins.slice(0, 1); }, waits: () => [], set(o) { Object.assign(S, o); for (const k in P) { P[k][0].visible = H[k][0].visible = k === S.g; } pinB.set(.3, P[S.g][1] + .12, 0); pinH.set(-1.05, H[S.g][1] + .1, .35); }, tick() {} };
}
