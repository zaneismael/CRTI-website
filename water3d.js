/* water3d.js: the REMORA app's water, for every 3D display on the site. The same moving skin, the same light on the sand, and soft rays.
   Everything is worked out on the graphics chip, so it costs a phone almost nothing. uT is a shared clock: { value: seconds }. */
import * as T from './dive/three.module.min.js';
const NS = `float w3h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float w3n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(w3h(i),w3h(i+vec3(1,0,0)),f.x),mix(w3h(i+vec3(0,1,0)),w3h(i+vec3(1,1,0)),f.x),f.y),mix(mix(w3h(i+vec3(0,0,1)),w3h(i+vec3(1,0,1)),f.x),mix(w3h(i+vec3(0,1,1)),w3h(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 w3v(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
float w3e(vec2 p,float t){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=w3v(i+g);o=.5+.42*sin(t+6.283*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
float w3c(vec2 p,float t){p+=vec2(sin(p.y*1.3+t*.5),cos(p.x*1.1-t*.4))*.22;float a=w3e(p,t),b=w3e(p*1.7+4.,t*1.2);return pow(1.-smoothstep(0.,.34,a),2.)*.75+pow(1.-smoothstep(0.,.4,b),2.)*.4;}`;
const where = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 w3W;').replace('#include <project_vertex>', '#include <project_vertex>\nw3W=(modelMatrix*vec4(transformed,1.)).xyz;'); };
/* the surface: ripples bend what it mirrors, and it turns to a mirror as you look along it */
export function skin(uT, color = '#8fd6e8') {
  const m = new T.MeshPhysicalMaterial({ color, roughness: .06, metalness: 0, transparent: true, opacity: .35, depthWrite: false, side: 2, envMapIntensity: 1.5 });
  m.onBeforeCompile = s => { s.uniforms.uT = uT; where(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 w3W;uniform float uT;\n${NS}\nfloat w3s(vec2 p){return w3n(vec3(p*13.,uT*.7))+w3n(vec3(p*27.+4.,uT*1.1))*.45;}`)
    .replace('#include <normal_fragment_maps>', '{float a=w3s(w3W.xz);vec3 g=vec3(w3s(w3W.xz+vec2(.012,0.))-a,0.,w3s(w3W.xz+vec2(0.,.012))-a);normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*.6*(gl_FrontFacing?1.:-1.));}')
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>\nfloat fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);gl_FragColor.a=clamp(.16+fr*.6+dot(gl_FragColor.rgb,vec3(.33))*.22,0.,.85);'); };
  m.customProgramCacheKey = () => 'w3-skin'; return m;
}
/* light that has come through the ripples, moving over sand and rock. wet: { value: 0 to 1 } */
export function lit(m, uT, wet = { value: 1 }, size = 13, k = .55) {
  m.userData.plain = 1; m.onBeforeCompile = s => { s.uniforms.uT = uT; s.uniforms.uWet = wet; where(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 w3W;uniform float uT,uWet;\n${NS}`)
    .replace('#include <opaque_fragment>', `if(uWet>.01){float up=max(.08,normalize(cross(dFdx(w3W),dFdy(w3W))).y);outgoingLight+=diffuseColor.rgb*vec3(.85,1.1,1.1)*w3c(w3W.xz*${size.toFixed(1)}+w3W.y*3.,uT*.8)*up*uWet*${k.toFixed(2)};outgoingLight*=mix(vec3(1.),vec3(.8,.96,1.),uWet);}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'w3-lit' + size + k; return m;
}
/* soft rays hanging under the surface, always facing the viewer. Place the group at the water line */
export function rays(uT, w, h, d, n = 7, k = .16) {
  const g = new T.Group(), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, uniforms: { uT, k: { value: k } }, vertexShader: 'attribute float aS;varying vec2 vU;varying float vS;void main(){vU=uv;vS=aS;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;varying float vS;uniform float uT,k;void main(){float e=sin(vU.x*3.1416);float p=.5+.5*sin(uT*(.35+fract(vS*.37)*.4)+vS*5.);gl_FragColor=vec4(.72,.95,1.,e*e*pow(vU.y,1.4)*(.25+.75*p)*k);}' });
  const geo = new T.BufferGeometry(), P = [], U = [], S = [], I = []; for (let i = 0; i < n; i++) { const a = (i + .5) / n - .5, x = a * w * .86, z = ((i * .618) % 1 - .5) * d * .7, b = w * (.035 + (i * .37 % 1) * .05), lean = w * .07; P.push(x - b * .55, 0, z, x + b * .55, 0, z, x - b * 1.5 + lean, -h, z, x + b * 1.5 + lean, -h, z); U.push(0, 1, 1, 1, 0, 0, 1, 0); S.push(i, i, i, i); const q = i * 4; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setAttribute('aS', new T.Float32BufferAttribute(S, 1)); geo.setIndex(I); const q = new T.Mesh(geo, m); q.renderOrder = 6; q.frustumCulled = false; g.add(q); g.userData.k = m.uniforms.k; return g;
}
