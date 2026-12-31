/* scope3d.js: the CRTI smart microscope as a model you can turn all the way round. The raven on its base is the power button.
   mount(el, { on, power(), lens }) -> { set({ on, lens, light, stage }), turn(d), free() } */
import * as THREE from './dive/three.module.min.js';
import { GLTFLoader } from './dive/GLTFLoader.js';
import { env } from './kit3d.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), PI = Math.PI;
export async function mount(el, o = {}) {
  const cv = document.createElement('canvas'); cv.className = 'd3c'; cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'The CRTI smart microscope in 3D. Drag to turn it all the way round, or use the arrow keys. The raven button on its base switches it on and off.');
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 60); s.environment = env(r); s.environmentIntensity = .8;
  const key = new THREE.DirectionalLight('#fff1dc', 2.6); key.position.set(4, 7, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.normalBias = .02; key.shadow.bias = -.0004; Object.assign(key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -3, near: 1, far: 18 }); s.add(key);
  const rim = new THREE.DirectionalLight('#62c4e2', 2.2); rim.position.set(-5, 4, -5); s.add(rim);
  /* bench */
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.1, .1, 120), new THREE.MeshStandardMaterial({ color: '#14191d', roughness: .62, metalness: 0 })); top.position.y = -.05; top.receiveShadow = true; s.add(top);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(2.06, .014, 10, 160).rotateX(PI / 2), new THREE.MeshStandardMaterial({ color: '#d2a35c', roughness: .25, metalness: 1 })); edge.position.y = -.012; s.add(edge);
  const g = await new GLTFLoader().loadAsync((o.base || '') + 'models/microscope.glb'), root = g.scene, by = {}, M = {};
  root.traverse(x => { by[x.name] = x; if (x.isMesh) { const m = x.material; x.castShadow = !/lamp|aperture|slide|halo|led|mark/.test(m.name); x.receiveShadow = true; if (m.map) m.map.anisotropy = 8; M[m.name] = m; if (m.name === 'halo' || m.name === 'btnface' || m.name === 'logo' || /^mark/.test(m.name)) x.userData.btn = 1; } });
  s.add(root); const stage = by.stage, turret = by.turret, sy = stage ? stage.position.y : 0, btn = by.button, bp = new THREE.Vector3(); btn?.getWorldPosition(bp);
  const glow = new THREE.PointLight('#fff0d2', 0, 2.6, 2); glow.position.set(0, .62, 0); s.add(glow); const pool = new THREE.PointLight('#58dff0', 0, 2, 2); pool.position.set(0, 2.2, .35); s.add(pool); const kiss = new THREE.PointLight('#58dff0', 0, 1.1, 2); kiss.position.copy(bp).add(new THREE.Vector3(0, .25, .1)); s.add(kiss);
  const S = { on: 0, lens: 2, light: 1, stage: 0, ...o }; let p = S.on ? 1 : 0, yaw = .5, pit = .2, zoom = 1, spin = calm ? 0 : 1, a = 0, z = 0, W = 0, H = 0, raf = 0, last = 0, seen = true, dead = 0, hot = 4, t = 0, drag = null, moved = 0, press = 0;
  const q0 = turret ? turret.quaternion.clone() : null, axis = new THREE.Vector3(0, 1, 0), qt = new THREE.Quaternion();
  el.prepend(cv);
  const size = () => { W = el.clientWidth; H = el.clientHeight; if (!W || !H) return; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); kick(); };
  const place = () => { const f = Math.tan(cam.fov * PI / 360), d = Math.max(1.86 / f, 1.62 / (f * cam.aspect)) / zoom, c = 1.5 - (zoom - 1) * .25; cam.position.set(Math.sin(yaw) * Math.cos(pit) * d, c + Math.sin(pit) * d, Math.cos(yaw) * Math.cos(pit) * d); cam.lookAt(0, c, 0); };
  function frame(n) {
    raf = 0; if (dead) return; if (!cv.isConnected) return free(); const dt = Math.min(.05, last ? (n - last) / 1000 : .016); last = n; t += dt; const k = v => calm ? 1 : 1 - Math.exp(-dt * v);
    p += ((S.on ? 1 : 0) - p) * k(3.2); a += ((S.lens || 0) * PI / 2 - a) * k(5); z += (S.stage * .05 - z) * k(6); press += (0 - press) * k(9); if (spin && !drag) yaw += dt * .22;
    if (turret) turret.quaternion.copy(q0).multiply(qt.setFromAxisAngle(axis, a)); if (stage) stage.position.y = sy + z; if (btn) btn.position.y = bp.y - press * .012;
    const br = calm ? 1 : .86 + Math.sin(t * 2.1) * .14; if (M.lamp) M.lamp.emissiveIntensity = p * (1.2 + S.light * 4.5); if (M.led) M.led.emissiveIntensity = p * 4 * br; if (M.halo) { M.halo.emissiveIntensity = S.on ? 1 + p * 4.5 * br : .55 + (calm ? .3 : (Math.sin(t * 2.4) + 1) * .7); M.halo.emissive.set(S.on ? '#4fe3f2' : '#e8b45f'); }
    for (const m of [M.mark]) if (m) m.emissiveIntensity = .3 + p * 1.1; glow.intensity = p * (1 + S.light * 4); pool.intensity = p * 1.8 * br; kiss.intensity = p * 1.1 * br;
    place(); r.render(s, cam); if (o.onDraw) { const v = bp.clone().add(new THREE.Vector3(0, .05, 0)).project(cam); o.onDraw((v.x + 1) / 2 * W, (1 - v.y) / 2 * H, Math.cos(yaw) > .1); }
    if (seen && !document.hidden && (!calm || hot-- > 0)) raf = requestAnimationFrame(frame);
  }
  const kick = () => { hot = 4; if (!raf && !dead && W) { last = 0; raf = requestAnimationFrame(frame); } };
  const ray = new THREE.Raycaster(), hit = e => { const b = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const h = ray.intersectObject(root, true)[0]; return !!h && h.point.distanceTo(bp) < .27; };
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; moved = 0; try { cv.setPointerCapture(e.pointerId); } catch {} });
  cv.addEventListener('pointermove', e => { if (!drag) { cv.style.cursor = hit(e) ? 'pointer' : 'grab'; return; } const x = e.clientX - drag[0], y = e.clientY - drag[1]; moved += Math.abs(x) + Math.abs(y); if (moved > 5) spin = 0; yaw -= x * .009; pit = clamp(pit + y * .006, -.02, 1.25); drag = [e.clientX, e.clientY]; kick(); });
  cv.addEventListener('pointerup', e => { if (drag && moved < 6 && hit(e)) { press = 1; o.power?.(); } drag = null; kick(); }); cv.addEventListener('pointercancel', () => { drag = null; });
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && !document.fullscreenElement) return; e.preventDefault(); zoom = clamp(zoom * (1 - e.deltaY * .002), .8, 3); kick(); }, { passive: false });
  cv.addEventListener('keydown', e => { const d = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (!d) return; e.preventDefault(); spin = 0; yaw += d[0]; pit = clamp(pit + d[1], -.02, 1.25); kick(); });
  const ro = new ResizeObserver(size); ro.observe(el); const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) kick(); }); io.observe(el); document.addEventListener('visibilitychange', kick);
  function free() { if (dead) return; dead = 1; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', kick); s.traverse(x => { x.geometry?.dispose(); if (x.material) { x.material.map?.dispose(); x.material.dispose(); } }); s.environment?.dispose(); r.dispose(); r.forceContextLoss?.(); }
  size();
  return { set(v) { if (v.on !== undefined && v.on !== S.on) press = 1; Object.assign(S, v); kick(); }, turn(d) { spin = 0; yaw += d; kick(); }, zoom(d) { zoom = clamp(zoom * d, .8, 3); kick(); }, home() { yaw = .5; pit = .2; zoom = 1; kick(); }, view(y, p2) { spin = 0; yaw = y; pit = p2; kick(); }, free, get dead() { return dead; } };
}
