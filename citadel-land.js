/* The country around the citadel: a hill, meadows, a forest, a road to the gate, a river with a stone bridge, a village and mountains.
   Everything is drawn in code. Used by citadel-scene.js. ground(x, z) gives the height of the land. */
import * as T from './dive/three.module.min.js';
const C = h => new T.Color(h), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fb = (x, z, n = 4) => { let a = .5, s = 0; for (let i = 0; i < n; i++) { s += a * noise(x, z); x = x * 2.03 + 17; z = z * 2.03 + 9; a *= .5; } return s; };
const ridge = (x, z) => { let a = .55, s = 0; for (let i = 0; i < 5; i++) { s += a * (1 - Math.abs(noise(x, z) * 2 - 1)); x = x * 2.1 + 5; z = z * 2.1 + 31; a *= .47; } return s; };

const riverZ = x => 23.5 + Math.sin(x * .075 + .6) * 4.6 + Math.sin(x * .021) * 5; /* the river runs across the front of the valley */
const roadX = z => Math.sin((z - 6) * .13) * 2.6 * sm(6, 14, z); /* the road from the gate to the bridge and beyond */
const WATER = -1.05, VILLAGE = [[-13.5, 1.5], [-15.2, 3.4], [-12.2, 4.2], [-16.8, .6], [-11.6, -1.4], [-17.6, 3.1]];
let KNOLL = [];
function ground(x, z) {
  const r = Math.hypot(x, z), th = Math.atan2(z, x), roll = (fb(x * .045 + 3, z * .045 + 8) - .47) * 7 * sm(11, 42, r);
  let h = .1 + .5 * Math.exp(-r * r / 130) + roll; if (r < 11) h = .1 + .45 * sm(11, 6, r) * (z > 2 ? sm(7.5, 3, z) : 1);
  for (const [a, b] of KNOLL) { const d = (x - a) ** 2 + (z - b) ** 2; if (d < 60) h += (.95 - h) * Math.exp(-d / 9); }
  for (const [a, b] of VILLAGE) { const d = (x - a) ** 2 + (z - b) ** 2; if (d < 14) h += (.35 - h) * Math.exp(-d / 3.5); }
  if (r > 78) h += Math.pow(ridge(Math.cos(th) * 3.3 + r * .011 + 20, Math.sin(th) * 3.3 + r * .011 + 20), 2.1) * 58 * sm(82, 190, r);
  if (z > 5 && z < 60) { const d = Math.abs(x - roadX(z)); if (d < 3) h += (Math.min(h, .35) * .5 - h * .5) * sm(3, 1, d); }
  const d = Math.abs(z - riverZ(x)); if (r < 130 && d < 8) h += (-2 - h) * sm(5.2, .9, d);
  return h;
}

export function land(o) {
  KNOLL = o.posts; const { small, still } = o, g = new T.Group(), R = small ? 92 : 132, A = small ? 150 : 220, P = [], K = [], I = [], col = new T.Color(), c2 = new T.Color();
  /* rings of ground that widen with distance, so the near land is fine and the far land is cheap */
  const GR = [C('#5d7a35'), C('#7f8f3e'), C('#46652f'), C('#9a9a4c')], EARTH = C('#a98c62'), ROCK = C('#77736d'), SNOW = C('#f4ede4'), PINE = C('#3c5638'), SAND = C('#a89770');
  const rad = i => { const u = i / R; return 2 + 62 * u + 176 * u * u * u; };
  for (let i = 0; i <= R; i++) for (let k = 0; k <= A; k++) {
    const r = rad(i), t = k / A * Math.PI * 2, x = Math.cos(t) * r, z = Math.sin(t) * r, y = ground(x, z), e = .5 + r * .006, sl = Math.hypot(ground(x + e, z) - y, ground(x, z + e) - y) / e; P.push(x, y, z);
    const n = fb(x * .11, z * .11, 3), m = fb(x * .5 + 40, z * .5, 2); col.copy(GR[0]).lerp(GR[1], sm(.3, .62, n)).lerp(GR[2], sm(.45, .72, m) * .75); if (n > .55) col.lerp(GR[3], sm(.55, .7, n) * .5);
    const dr = Math.abs(x - roadX(z)); if (z > 5.6 && z < 64) col.lerp(EARTH, sm(1.15, .55, dr + m * .35)); const dv = Math.abs(z - riverZ(x)); if (r < 130) col.lerp(SAND, sm(2.9, 1.7, dv) * .8);
    if (r > 74) { col.lerp(PINE, sm(74, 100, r) * sm(34, 10, y) * .85); col.lerp(ROCK, sm(.55, 1, sl) * .9); col.lerp(SNOW, sm(19, 27, y + (m - .4) * 14) * sm(3.2, .9, sl)); } else col.lerp(ROCK, sm(.9, 1.5, sl) * .6);
    c2.copy(col).multiplyScalar(.86 + hash(i, k % A) * .2); K.push(c2.r, c2.g, c2.b);
  }
  for (let i = 0; i < R; i++) for (let k = 0; k < A; k++) { const a = i * (A + 1) + k, b = a + 1, c = a + A + 1, d = c + 1; I.push(a, b, c, b, d, c); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(K, 3)); G.setIndex(I); G.computeVertexNormals();
  const gm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  gm.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP;float gh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>', `#include <color_fragment>
{float d=length(vP.xz-cameraPosition.xz),q=exp(-d*.012);diffuseColor.rgb*=1.+q*((gn(vP.xz*2.3)-.5)*.34+(gn(vec2(vP.x*9.,vP.z*5.))-.5)*.3)+(gn(vP.xz*.16+7.)-.5)*.3;float hi=smoothstep(6.,18.,vP.y);diffuseColor.rgb*=1.+hi*((gn(vec2((vP.x+vP.z)*.5,vP.y*.9))-.5)*.5+(gn(vec2((vP.x-vP.z)*1.3,vP.y*1.7))-.5)*.35);}`); };
  const gr = new T.Mesh(G, gm); gr.receiveShadow = true; g.add(gr);

  /* the river */
  const rp = [], ri = [], N = 150; for (let i = 0; i <= N; i++) { const x = -120 + 240 * i / N, z = riverZ(x); rp.push(x, WATER, z - 2.7, x, WATER, z + 2.7); if (i < N) { const a = i * 2; ri.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setIndex(ri);
  g.add(new T.Mesh(rg, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t: o.t, s: { value: o.sun } }, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec3 w;uniform float t;uniform vec3 s;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float H(vec2 p){return n(p*vec2(.9,1.8)-vec2(t*.5,0.))*.6+n(p*vec2(2.1,4.)-vec2(t*.8,0.))*.4;}
void main(){vec2 p=w.xz;float e=.15,a=H(p),x=H(p+vec2(e,0.)),z=H(p+vec2(0.,e));vec3 N=normalize(vec3((a-x)/e*.06,1.,(a-z)/e*.06)),V=normalize(cameraPosition-w),R=reflect(-V,N);float f=.08+.92*pow(1.-max(dot(N,V),0.),3.);vec3 sky=mix(vec3(.98,.72,.5),vec3(.36,.52,.66),smoothstep(0.,.5,abs(R.y)));vec3 c=mix(vec3(.10,.24,.25),sky,f*.85+.12)+vec3(1.,.78,.5)*pow(max(dot(R,s),0.),90.)*.4;gl_FragColor=vec4(c*vec3(.80,.86,.90),1.);}` })));

  /* many copies of one shape, each with its own colour */
  const seedy = (n => () => (n = n * 48271 % 2147483647) / 2147483647)(91), many = (geo, mat, list) => { const m = new T.InstancedMesh(geo, mat, list.length), d = new T.Object3D(); list.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.scale.set(q[3], q[4], q[3]); d.rotation.set(0, q[5] || 0, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c2.set(q[6]).multiplyScalar(.82 + seedy() * .36)); }); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; g.add(m); return m; };
  const join = L => { const p = [], n = []; for (const q of L) { const f = q.index ? q.toNonIndexed() : q; p.push(...f.attributes.position.array); n.push(...f.attributes.normal.array); } const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(p, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return r; };
  const cone = (r, h, y) => new T.ConeGeometry(r, h, 7).translate(0, y, 0), lump = (r, x, y, z) => { const q = new T.IcosahedronGeometry(r, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const k = .86 + .28 * hash(Math.round(p.getX(i) * 40), Math.round(p.getY(i) * 40 + p.getZ(i) * 90)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } q.computeVertexNormals(); return q.translate(x, y, z); };
  const pineG = join([0, 1, 2, 3, 4, 5].map(i => new T.ConeGeometry(.5 - i * .077, .62, 9, 1, true).rotateY(i * 1.3).translate(i % 2 ? .025 : -.025, .62 + i * .33, 0))), oakG = join([lump(.62, 0, 1.3, 0), lump(.44, .42, 1.12, .12), lump(.46, -.38, 1.16, -.14), lump(.36, .05, 1.74, .05)]), trunkG = new T.CylinderGeometry(.07, .11, .8, 6).translate(0, .4, 0);
  const pines = [], oaks = [], trunks = [], flowers = [], far = [], free = (x, z, m = 0) => Math.hypot(x / 10.6, z / 8.6) > 1 + m * .1 && Math.abs(x - roadX(z)) > 1.7 + m && Math.abs(z - riverZ(x)) > 3.9 && !KNOLL.some(k => Math.hypot(x - k[0], z - k[1]) < 3.1) && !VILLAGE.some(k => Math.hypot(x - k[0], z - k[1]) < 1.9);
  for (let i = 0, n = small ? 2600 : 6200; i < n; i++) { const r = 11 + 70 * Math.pow(seedy(), .72), a = seedy() * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r, d = fb(x * .06 + 11, z * .06 + 2, 3) + (z < -6 ? .1 : 0) + (r > 40 ? .08 : 0); if (d < .47 || !free(x, z, .4) || r > 49 && r < 62 && z > 0) continue; const y = ground(x, z) - .08, s = (.5 + seedy() * .55), k = seedy(); if (k < .68) pines.push([x, y, z, s, s * (1 + seedy() * .45), seedy() * 6, ['#3a5a3c', '#304f37', '#46623a'][k * 4.4 | 0]]); else { oaks.push([x, y, z, s * 1.1, s, seedy() * 6, ['#66803a', '#4f7236', '#5c7a34', '#73863c', '#486a35', '#9c8a3a', '#a8763a'][seedy() * 7 | 0]]); trunks.push([x, y, z, s, s, 0, '#5a4630']); } }
  for (let i = 0, n = small ? 2600 : 7000; i < n; i++) { const r = 66 + 74 * seedy(), a = seedy() * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r, y = ground(x, z); if (y > 17 || fb(x * .05, z * .05 + 9, 2) < .34 || Math.abs(z - riverZ(x)) < 4) continue; const s = .85 + seedy() * .6; far.push([x, y - .2, z, s, s * 1.15, 0, '#3a5840']); }
  for (let i = 0, n = small ? 900 : 2200; i < n; i++) { const a = seedy() * 6.283, r = 9 + 24 * seedy(), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!free(x, z) || fb(x * .22, z * .22 + 50, 2) < .36) continue; flowers.push([x, ground(x, z) + .07, z, .05 + seedy() * .05, .07, 0, ['#f2e6c8', '#d98a9a', '#e8c04a', '#9a86c8', '#f0f0ea', '#c8503c'][seedy() * 6 | 0]]); }
  const leaf = new T.MeshStandardMaterial({ roughness: .95, flatShading: true }); const shade = [many(pineG, leaf, pines), many(oakG, leaf, oaks)]; shade.forEach(m => { m.castShadow = !small; m.receiveShadow = true; }); many(trunkG, leaf, trunks); many(new T.ConeGeometry(.55, 2.3, 5, 1, true).translate(0, 1.1, 0), leaf, far); many(new T.IcosahedronGeometry(1, 0), leaf, flowers);

  /* the bridge, the village and the walls beside the road: small boxes in one mesh */
  const S = o.kit(), W = o.kit(), L = o.kit(), box = new T.BoxGeometry(1, 1, 1), roof = (() => { const q = new T.CylinderGeometry(.01, .78, .62, 4, 1); q.rotateY(Math.PI / 4); return q; })(), bz = riverZ(0), bx = roadX(bz);
  for (let i = -9; i <= 9; i++) { const u = i / 9, z = bz + u * 4.6, y = .1 + (1 - u * u) * .95; S.add(box, '#8f8b82', bx, y - .14, z, 0, 0, 0, 1.9, .3, .54); for (const s of [-1, 1]) S.add(box, '#a09a8d', bx + s * .92, y + .2, z, 0, 0, 0, .18, .46, .54); }
  for (const z of [-1.55, 1.55]) for (const q of [-1, 0, 1]) S.add(box, '#77756f', bx, -1 + q * .35, bz + z, 0, 0, 0, 1.9, .5, .62 + q * .12); S.add(new T.TorusGeometry(1.5, .2, 6, 16, Math.PI), '#9a9588', bx + .86, -.75, bz, 0, Math.PI / 2); S.add(new T.TorusGeometry(1.5, .2, 6, 16, Math.PI), '#9a9588', bx - .86, -.75, bz, 0, Math.PI / 2);
  const glows = []; for (const s of [-1, 1]) for (const e of [-1, 1]) { const x = bx + s * .95, z = bz + e * 4.5; W.add(new T.CylinderGeometry(.03, .04, 1, 6), '#2a241c', x, .75, z); L.add(new T.IcosahedronGeometry(.09, 1), '#ffbe6b', x, 1.28, z); glows.push([x, 1.28, z, 1, '#ffb45c', .55]); }
  VILLAGE.forEach(([x, z], i) => { const y = ground(x, z), a = i * 1.1, c = Math.cos(a), s = Math.sin(a), w = 1.25 + (i % 3) * .2; S.add(box, ['#d8c9ab', '#c9b797', '#e0d4ba'][i % 3], x, y + .42, z, 0, a, 0, w, .95, 1.05); W.add(roof, ['#7d4630', '#8c5336', '#6a4232'][i % 3], x, y + 1.2, z, 0, a, 0, w * .98, 1.05, 1.15); W.add(box, '#8a7a68', x + c * .35, y + 1.35, z - s * .35, 0, a, 0, .18, .6, .18); W.add(box, '#4a3524', x + s * .53, y + .25, z + c * .53, 0, a, 0, .24, .5, .04); for (const q of [-.36, .36]) L.add(box, '#ffbf70', x + c * q + s * .53, y + .5, z - s * q + c * .53, 0, a, 0, .18, .2, .04); glows.push([x + s * .7, y + .5, z + c * .7, 1, '#ffb45c', .35]); });
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = 8 + i * 1.15; if (Math.abs(z - riverZ(0)) < 5) continue; const x = roadX(z) + s * 1.25; S.add(box, '#8f8b82', x, ground(x, z) + .1, z, 0, 0, 0, .22, .34, .8); }
  return { g, S, W, L, glows };
}
export { ground };
