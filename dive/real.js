/* real.js: gives every plain surface in a scene the small unevenness that real things have.
   enrich(root, { s }) walks the scene. s is how many scene units make about 10 cm. Stone, cloth, plastic and metal are told apart by how rough and how metallic they are.
   Materials that already have their own picture or shader are left alone. room(renderer) is a soft-lit room for things to reflect. */
import * as THREE from './three.module.min.js';
const NOISE = `float rh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(rh(i),rh(i+vec3(1,0,0)),f.x),mix(rh(i+vec3(0,1,0)),rh(i+vec3(1,1,0)),f.x),f.y),mix(mix(rh(i+vec3(0,0,1)),rh(i+vec3(1,0,1)),f.x),mix(rh(i+vec3(0,1,1)),rh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float rf(vec3 p){return rn(p)*.55+rn(p*2.1+3.)*.28+rn(p*4.5+7.)*.17;}`;
const done = new WeakSet();
export function enrich(root, o = {}) {
  const s = o.s || 1; root.traverse(q => { for (const m of [].concat(q.material || [])) if (m.isMeshStandardMaterial && !done.has(m)) { const g = q.geometry; if (g && !g.boundingSphere) g.computeBoundingSphere(); one(m, s, (g?.boundingSphere?.radius || 0) * Math.max(q.scale.x, q.scale.y, q.scale.z) > 14 * s); } });
}
function one(m, s, big) { // big: a floor or a wall, which is flatter than a stone
  if (done.has(m) || !m.isMeshStandardMaterial || m.normalMap || m.userData.plain) return; done.add(m); const old = m.onBeforeCompile, oldKey = m.customProgramCacheKey, had = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile'); if (had && !/caustic|cau|wet/.test(String(oldKey))) { if (!m.userData.over) return; }
  const metal = m.metalness > .75, stone = !metal && m.roughness > .82, soft = !metal && !stone && m.roughness > .56, glass = m.transparent && m.opacity < .8, mode = glass ? 0 : metal ? 1 : stone ? 3 : soft ? 2 : 4; if (!mode) return;
  if (mode === 4 && m.isMeshPhysicalMaterial && !m.clearcoat) { m.clearcoat = .25; m.clearcoatRoughness = .3; }
  const f = (1 / s).toFixed(4);
  m.onBeforeCompile = (h, r) => {
    if (had) old.call(m, h, r);
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRe;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec3 sc_=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vRe=position*sc_*' + f + ';}');
    h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRe;\n' + NOISE)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + { 1: '', 2: 'diffuseColor.rgb*=.86+.26*rf(vRe*3.);', 3: '{float a_=rf(vRe*2.4),b_=rn(vRe*24.);diffuseColor.rgb*=' + (big ? '(.8+.36*a_)*(.95+.1*b_)' : '(.58+.72*a_)*(.84+.3*b_)') + ';diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,1.02,.84),smoothstep(.4,.7,rn(vRe*1.3+9.))*.6);}', 4: 'diffuseColor.rgb*=.94+.12*rn(vRe*2.);' }[mode])
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + { 1: 'roughnessFactor=clamp(roughnessFactor*(.7+.75*rf(vRe*vec3(2.,16.,2.))),.05,1.);', 2: 'roughnessFactor=clamp(roughnessFactor*(.82+.36*rn(vRe*9.)),.05,1.);', 3: '', 4: 'roughnessFactor=clamp(roughnessFactor*(.86+.3*rf(vRe*1.6)),.04,1.);' }[mode])
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + { 1: '{vec3 p=vRe*vec3(3.,60.,3.);float n=rn(p);normal=normalize(normal-vec3(0.,rn(p+vec3(0.,.4,0.))-n,0.)*.05);}', 2: '{vec3 p=vRe*34.;float n=rn(p),k_=1.-smoothstep(.3,1.2,length(fwidth(p)));if(k_>0.)normal=normalize(normal-(viewMatrix*vec4(rn(p+vec3(.4,0.,0.))-n,rn(p+vec3(0.,.4,0.))-n,rn(p+vec3(0.,0.,.4))-n,0.)).xyz*.16*k_);}', 3: '{vec3 p=vRe*' + (big ? '14.' : '8.') + ';float n=rf(p),k_=1.-smoothstep(.25,1.1,length(fwidth(p)));if(k_>0.)normal=normalize(normal-(viewMatrix*vec4(rf(p+vec3(.35,0.,0.))-n,rf(p+vec3(0.,.35,0.))-n,rf(p+vec3(0.,0.,.35))-n,0.)).xyz*' + (big ? '.3' : '1.1') + '*k_);}', 4: '{vec3 p=vRe*70.;float n=rn(p);normal=normalize(normal-(viewMatrix*vec4(rn(p+vec3(.4,0.,0.))-n,rn(p+vec3(0.,.4,0.))-n,0.,0.)).xyz*.025);}' }[mode]);
  }; const k0 = had ? oldKey.call(m) : ''; m.customProgramCacheKey = () => 'real' + mode + (big ? 'b' : '') + f + k0; m.needsUpdate = true;
}
export function room(r, tint = '#0c1216') {
  const s = new THREE.Scene(), q = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(tint); q('#fff6e6', 8, 5, 2, 2, 6, 3); q('#cfe9f5', 3.4, 3, 6, -7, 2.5, 2); q('#ffdca8', 3, 1, 5, 7, 1.5, -1); q('#8fc0d2', 1.4, 9, 1, 0, 3, -8); q('#fff', 2, 4, .5, 0, 1.5, 8); q('#352c22', 1, 14, 14, 0, -5, 0); const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
