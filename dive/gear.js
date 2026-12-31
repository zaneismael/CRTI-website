/* Gear up: a walk through the clip-on kit as if the hardware were here. Every connection is simulated.
   STEPS is plain data. Each step lights its parts, turns the model and says one line. */
import * as THREE from './three.module.min.js';
import { enrich, room } from './real.js';
import { buildDiver, ANCHOR, clamp, rim } from './models.js';
export const STEPS = [
  { do: 'Hold Select on the strap', where: 'Controller, right shoulder strap', see: 'controller', on: ['controller', 'processor'], say: 'Good morning. REMORA is awake, and the battery is at 96 percent.', done: 'Controller and processor on' },
  { do: 'Let the sensors join', where: 'Nothing to press. They answer by themselves', see: 'heart', on: ['pressure', 'temperature', 'heart', 'reader', 'camera', 'watch'], say: 'Pressure, temperature, heart, breathing, gauge reader, camera and watch are connected.', done: 'Sensors and watch connected' },
  { do: 'Plug in the goggles', where: 'Gold socket, top of the right shoulder strap', see: 'port', on: ['port', 'cable', 'mask', 'audio'], say: 'Goggles connected. Look at the upper corner of your view. Can you read the display?', done: 'Goggles display on' },
  { do: 'Find buddy and boat', where: 'Press Select once', see: 'processor', on: [], say: 'Your buddy and the boat can hear us.', done: 'Buddy and boat linked' },
  { do: 'I checked my gear by hand', where: 'Inflator, dump valves, weights, releases and air', see: 'controller', on: [], say: 'Thank you. I cannot check those for you. Your buddy should check them too.', done: 'Diver and buddy check confirmed' },
  { do: 'Start the dive', where: 'Press Select. Dive Mode opens in the goggles', see: 'mask', on: [], dive: 1 },
];
export function createGear(root, { calm, speak, fx, dive }) {
  const canvas = root.querySelector('canvas'), list = root.querySelector('.rd-steps'), said = root.querySelector('.rd-gsay'), tag = root.querySelector('.rd-gtag');
  let R = null, at = 0, raf = 0, seen = false, W = 0, H = 0, yaw = 2.65, want = null, drag = null, busy = 0, dead = false; const timers = [], later = (f, ms) => timers.push(setTimeout(() => dead || f(), ms));
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, .1, 20), g = new THREE.Group(), d = buildDiver({ glow: .75 }), lamps = {}, U = d.userData, v = new THREE.Vector3(); S.add(g); g.add(d); d.position.y = -1.32; U.legs.forEach((l) => { l.visible = false; });
  // the person becomes a hologram, so the gear stands out
  const ghost = rim({ color: '#0a3542', roughness: .6, transparent: true, opacity: .2, depthWrite: false }, '#4fe3f2', .9); d.traverse((o) => { if (U.body.includes(o.material)) o.material = ghost; });
  const OFF = new THREE.Color('#20323a'), ON = new THREE.Color('#62ecff'); for (const [k, o] of Object.entries(U.parts)) { const m = new THREE.MeshBasicMaterial({ color: OFF }); let hit = 0; o.traverse((q) => { if (q.material === U.light) { q.material = m; hit = 1; } }); lamps[k] = { m, on: 0, v: 0, hit }; } U.parts.cable.visible = false; U.light.color.copy(OFF); const trim = { on: 0, v: 0 };
  S.add(new THREE.HemisphereLight('#aeeaf5', '#0a1d28', 1)); for (const [c, i, ...p] of [['#fff1d6', 3.2, 2, 3, 4], ['#4fe3f2', 3, -4, 1, -3], ['#9ccfff', 2, 3, 1, -4]]) { const l = new THREE.DirectionalLight(c, i); l.position.set(...p); S.add(l); }
  const frame = (now) => { raf = 0; if (dead || !canvas.isConnected) return; const w = canvas.clientWidth, h = canvas.clientHeight; if (w && (w !== W || h !== H)) { W = w; H = h; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } const t = now / 1000;
    if (want !== null) { yaw += (want - yaw) * .07; if (Math.abs(want - yaw) < .004) want = null; } else if (!calm && !drag && !at) yaw += .003; g.rotation.y = yaw; cam.position.set(0, .22, 2.35 / Math.min(1, cam.aspect * 1.05)); cam.lookAt(0, .05, 0);
    for (const l of [...Object.values(lamps), trim]) { l.v += (l.on - l.v) * .06; const c = l.m ? l.m.color : U.light.color; c.copy(OFF).lerp(ON, l.v * (.86 + .14 * Math.sin(t * 2.4))); }
    R.render(S, cam); g.updateMatrixWorld(); const k = STEPS[Math.min(at, STEPS.length - 1)].see; v.set(...ANCHOR[k]); v.y -= 1.32; v.applyMatrix4(g.matrixWorld).project(cam); tag.style.transform = `translate(${(v.x / 2 + .5) * W}px,${(.5 - v.y / 2) * H}px) translate(-50%,-50%)`; if (seen && !document.hidden) raf = requestAnimationFrame(frame); };
  const kick = () => { if (!raf && seen && R) raf = requestAnimationFrame(frame); };
  const face = (k) => { const a = ANCHOR[k], w = -Math.atan2(a[0], a[2]) + (k === 'processor' ? -.2 : a[0] < 0 ? -.2 : .3); want = w + Math.round((yaw - w) / (Math.PI * 2)) * Math.PI * 2; if (calm) { yaw = want; want = null; } kick(); };
  const paint = () => { list.innerHTML = STEPS.map((s, i) => `<li class="${i < at ? 'ok' : i === at ? 'now' : ''}">${i === at ? `<button type="button" class="gold" data-gear ${busy ? 'disabled' : ''}>${s.do}</button><span>${s.where}</span>` : `<b>${i < at ? s.done : s.do}</b>`}</li>`).join('') + (at ? '<li class="re"><button type="button" data-gear-reset>Start again</button></li>' : ''); };
  function next() {
    if (busy) return; const s = STEPS[at]; if (s.dive) { fx('select'); return dive(); } busy = 1; paint(); face(s.see); fx('select'); const gap = s.on.length ? 420 : 0;
    s.on.forEach((k, i) => later(() => { lamps[k].on = 1; if (k === 'cable') U.parts.cable.visible = true; if (k === 'processor') trim.on = 1; fx('link'); }, 500 + i * gap)); later(() => { busy = 0; at++; said.textContent = s.say; speak(s.say); fx('note'); paint(); face(STEPS[at].see); list.querySelector('[data-gear]')?.focus({ preventScroll: true }); }, 900 + s.on.length * gap);
  }
  function reset() { timers.forEach(clearTimeout); at = 0; busy = 0; for (const l of Object.values(lamps)) l.on = 0; trim.on = 0; U.parts.cable.visible = false; said.textContent = 'The gear is off.'; paint(); face('controller'); }
  root.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if ('gear' in b.dataset) next(); else if ('gearReset' in b.dataset) reset(); else if (b.dataset.gturn) { want = yaw + b.dataset.gturn * .8; kick(); } });
  canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, yaw]; want = null; canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointermove', (e) => { if (drag) yaw = drag[1] + (e.clientX - drag[0]) * .009; }); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { drag = null; });
  paint(); said.textContent = 'The gear is off.';
  try { R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.25; S.environment = room(R); S.environmentIntensity = .55; enrich(d, { s: .1 }); } catch { root.classList.add('flat'); }
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; kick(); }); io.observe(canvas); document.addEventListener('visibilitychange', kick);
  return { dispose: () => { dead = true; timers.forEach(clearTimeout); io.disconnect(); document.removeEventListener('visibilitychange', kick); cancelAnimationFrame(raf); S.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); if (R) { R.dispose(); R.forceContextLoss(); } } };
}
