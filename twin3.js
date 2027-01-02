/* twin3.js: draws the live tank and habitat with real light: shadows, reflections, wet and dry surfaces, moving water.
   The twin still speaks plain WebGL. TWIN3(canvas) answers it like a WebGL context, notes what it wants drawn, and three.js draws that.
   If three.js cannot start, every call passes through to the browser's own WebGL and the twin looks as it did before. */
(() => {
'use strict';
const HERE = new URL('.', document.currentScript.src).href, C = { TRIANGLES: 4, SRC_ALPHA: 770, ONE: 1, ONE_MINUS_SRC_ALPHA: 771, BLEND: 3042, DEPTH_TEST: 2929, ARRAY_BUFFER: 34962, STATIC_DRAW: 35044, FLOAT: 5126, COLOR_BUFFER_BIT: 16384, DEPTH_BUFFER_BIT: 256, VERTEX_SHADER: 35633, FRAGMENT_SHADER: 35632, TEXTURE_2D: 3553, TEXTURE0: 33984 };
let lib = null; const load = () => lib ||= import(HERE + 'dive/three.module.min.js');
const NOISE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.1+3.)*.27+ns(p*4.3+7.)*.15+ns(p*9.1)*.08;}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
float ce(vec2 p,float t){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=h2(i+g);o=.5+.42*sin(t+6.283*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
float ca(vec2 p,float t){p+=vec2(sin(p.y*1.3+t*.5),cos(p.x*1.1-t*.4))*.22;float a=ce(p,t),b=ce(p*1.7+4.,t*1.2);return pow(1.-smoothstep(0.,.34,a),2.)*.75+pow(1.-smoothstep(0.,.4,b),2.)*.4;}`;
/* skin: how high each point of a scale stands (gH), and a tint that darkens the gaps. See fauna.js for the kinds */
const HIDE = `float lap(vec2 q,out float e,out float y){e=0.;y=0.;float r=floor(q.x);for(int i=1;i>=0;i--){float w=r-float(i),d=(q.x-w)/1.72,o=mod(w,2.)*.5,c=q.y-o-floor(q.y-o+.5),m=.53*sqrt(max(0.,1.-d*d*d*d));if(d>=0.&&d<1.&&abs(c)<m){e=1.-max(abs(c)/max(m,.01),d*d*d);y=c;return .25+d*.75-abs(c)*abs(c)*1.2;}}return 0.;}
float bead(vec2 q,float j,out float e){vec2 i=floor(q);float b=9.;for(int a=-1;a<2;a++)for(int c=-1;c<2;c++){vec2 g=i+vec2(float(a),float(c)),o=h2(g)*j+vec2(.5-j*.5);b=min(b,length(g+o-q));}e=clamp(1.-b*1.7,0.,1.);return sqrt(e);}
vec3 hide(vec2 q,float k){float e=0.,y=0.,h=0.;vec3 t=vec3(1.);
if(k<1.5){h=lap(q,e,y);h+=smoothstep(.13,0.,abs(y))*.45*step(.02,e);t=vec3(.62+.5*smoothstep(0.,.3,e));t+=smoothstep(.12,0.,abs(y))*.12;}
else if(k<2.5){h=bead(q,.5,e)*.5;t=vec3(.74+.34*e);float f=0.;float b=bead(q*.2,.7,f);if(f>.5){h+=smoothstep(.5,.85,f)*1.3;t*=1.+.18*smoothstep(.5,.9,f);}}
else if(k<3.5){h=bead(q,.4,e)*.32;t=vec3(.86+.2*e);}
else if(k<4.5){float b=min(q.y,34.-q.y);if(b<4.3){float f=fract(q.x*.8);h=f*.9;e=smoothstep(0.,.12,f)*smoothstep(4.3,3.9,b);t=vec3(.72+.3*e);}else{h=lap(q,e,y)*.8;t=vec3(.58+.5*smoothstep(0.,.28,e));}}
else if(k<5.5){h=ns(vec3(q*.9,1.))*.2+ns(vec3(q*2.6,4.))*.06;t=vec3(.94+.1*ns(vec3(q*.9,2.)));}
else if(k<6.5){h=lap(q,e,y)*.7;t=vec3(.6+.48*smoothstep(0.,.25,e));}
else if(k>7.5&&k<8.5){h=lap(q,e,y)*.5;t=vec3(.72+.34*smoothstep(0.,.3,e));}
else if(k>8.5){float f=fract(q.x+abs(fract(q.y*.5+.25)-.5)*.9);h=f*.7;t=vec3(.66+.4*smoothstep(0.,.16,f));}
gH=h;return t;}`;
const MOVE = `vec3 transformed=position;if(uSwim>0.){float a_=.5-position.x;transformed.z+=sin(uT*uF+position.x*5.5)*uSwim*a_*a_*.34;}
#ifdef SWAY
{vec4 w_=modelMatrix*vec4(transformed,1.);vec3 d_=vec3(sin(uT*1.1+w_.x*4.+w_.z*3.),0.,cos(uT*.8+w_.x*3.)*.7)*aE.y*uSway;transformed+=(inverse(modelMatrix)*vec4(d_,0.)).xyz;}
#endif
`;
window.TWIN3 = cv => {
  let real = null, R = null, T = null, list = [], cur = null, bound = null, U = {}, blend = 0, add = 0, depth = 1, queued = 0, tex = null, dead = 0;
  const wake = () => cv.dispatchEvent(new Event('webglcontextrestored'));
  const fake = {
    ...C, createShader: () => ({}), shaderSource() {}, compileShader() {}, getShaderParameter: () => 1, getShaderInfoLog: () => '', createProgram: () => ({}), attachShader() {}, linkProgram() {}, getProgramParameter: () => 1, getProgramInfoLog: () => '', useProgram() {}, bindAttribLocation() {}, enableVertexAttribArray() {}, vertexAttribPointer() {}, viewport() {}, clearColor() {}, pixelStorei() {}, texParameteri() {}, activeTexture() {},
    getUniformLocation: (_, n) => n, createBuffer: () => ({}), bindBuffer(_, b) { bound = b; }, bufferData(_, d) { bound.d = d; }, deleteBuffer(b) { if (b && b.g) { b.g.dispose(); b.g = null; } if (b) b.d = null; },
    createTexture: () => ({}), bindTexture(_, t) { tex = t; }, texImage2D(...a) { tex.im = a[5]; },
    enable(x) { if (x === C.BLEND) blend = 1; }, disable(x) { if (x === C.BLEND) blend = 0; }, blendFunc(a, b) { add = b === C.ONE; }, depthMask(v) { depth = v; },
    uniform1f(n, v) { U[n] = v; }, uniform1i() {}, uniform3f(n, a, b, c) { U[n] = [a, b, c]; }, uniform3fv(n, v) { U[n] = [v[0], v[1], v[2]]; }, uniformMatrix4fv(n, _, m) { U[n] = m; },
    clear() { list = []; if (R && !queued) { queued = 1; queueMicrotask(() => { queued = 0; if (R && !dead) try { render(); } catch (e) { console.error(e); dead = 1; } }); } },
    drawArrays() { if (!R || !bound || !bound.d) return; list.push({ b: bound, m: U.uM, mode: U.uMode || 0, a: U.uA ?? 1, hi: U.uHi, hk: U.uHk || 0, sw: U.uSwim || 0, f: U.uF || 0, sy: U.uSway || 0, sk: U.uSkin || 0, tx: U.uTx ? tex : null, fh: U.uFh || .2, av: U.uAv, blend, add, depth }); }
  };
  const pass = new Proxy({}, { get(_, k) { if (real) { const v = real[k]; return typeof v === 'function' ? v.bind(real) : v; } return fake[k]; } });
  const giveUp = () => { real = cv.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: false }); if (real) wake(); };

  let S, cam, sun, sky, spot, rim, fillL, bg, uG, pool = {}, inv, small = 0;
  function start(three) {
    T = three; R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.autoClear = true;
    S = new T.Scene(); cam = new T.PerspectiveCamera(40, 1, .1, 10.1); cam.matrixAutoUpdate = false; cam.matrixWorldAutoUpdate = false; inv = new T.Matrix4(); small = Math.min(screen.width, screen.height) < 600;
    /* a photographer's room to reflect: one long lamp above, a soft window left, a warm edge right */
    { const e = new T.Scene(), q = (c, i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; e.background = new T.Color('#0b1216'); q('#f4fbff', 9, 6, 1.4, 0, 6, 1); q('#cfe9f5', 4, 3, 6, -7, 2.5, 3); q('#ffdca8', 3, 1, 5, 7, 1.5, 0); q('#7fb4c8', 1.3, 9, 1.2, 0, 2, -8); q('#fff', 1.6, 4, .4, 1, 1.6, 8); q('#3a3027', 1, 14, 14, 0, -5, 0); const p = new T.PMREMGenerator(R); S.environment = p.fromScene(e, .03).texture; p.dispose(); }
    sun = new T.DirectionalLight('#fffaf0', 3); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -2.1, right: 2.1, top: 2.1, bottom: -2.1, near: .5, far: 9 }); sun.shadow.radius = 7; sun.shadow.bias = -.0006; sun.shadow.normalBias = .012; S.add(sun, sun.target);
    fillL = new T.DirectionalLight('#a9d6ea', 1); fillL.position.set(-3, 1.6, 4); S.add(fillL); sky = new T.HemisphereLight('#cfe6f2', '#4a3a2a', .5); S.add(sky);
    spot = new T.SpotLight('#ffb066', 0, 5, .52, .7, 1.4); spot.castShadow = false; S.add(spot, spot.target); rim = new T.DirectionalLight('#ffe2b8', 1.5); rim.position.set(2.4, 2.6, -4); S.add(rim);
    uG = { uT: { value: 0 }, uFog: { value: new T.Vector3() }, uBox: { value: new T.Vector3() }, uWet: { value: 0 }, uTop: { value: 0 }, uGrey: { value: 0 }, uLit: { value: 1 }, uHeat: { value: 0 }, uScan: { value: 1 }, uWarmX: { value: -10 }, uAsp: { value: 1 } };
    bg = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uFog: uG.uFog, uAsp: uG.uAsp }, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.9999,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 uFog;uniform float uAsp;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){float d=length(v*vec2(uAsp*.8,1.)-vec2(0.,.16));vec3 c=mix(uFog*.85+vec3(.045),vec3(.02,.026,.031),smoothstep(0.,1.5,d));c+=(h(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(c,1.);}' })); bg.frustumCulled = false; bg.renderOrder = -10; S.add(bg);
    cv.addEventListener('webglcontextlost', e => e.preventDefault()); wake();
  }
  const geo = b => { if (b.g) return b.g; const i = new T.InterleavedBuffer(b.d, 11), g = new T.BufferGeometry(); g.setAttribute('position', new T.InterleavedBufferAttribute(i, 3, 0)); g.setAttribute('normal', new T.InterleavedBufferAttribute(i, 3, 3)); g.setAttribute('color', new T.InterleavedBufferAttribute(i, 3, 6)); g.setAttribute('aE', new T.InterleavedBufferAttribute(i, 2, 9)); let s = 0; for (let q = 10; q < b.d.length; q += 11) if (b.d[q]) { s = 1; break; } g.userData.sway = s; return b.g = g; };
  const own = () => ({ uSwim: { value: 0 }, uF: { value: 0 }, uSway: { value: 0 }, uHi: { value: new T.Vector3() }, uHk: { value: 0 }, uSkin: { value: 0 }, uTx: { value: 0 }, uPic: { value: null }, uFh: { value: .2 }, uAv: { value: new T.Vector3() } });
  const vert = s => s.replace('#include <common>', '#include <common>\nattribute vec2 aE;uniform float uT,uSwim,uF,uSway;varying vec3 vO,vW,vNw;varying float vE,vS;\n#define SWAY').replace('#include <begin_vertex>', MOVE + 'vO=position;vE=aE.x;vS=aE.y;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  /* solid things. The colour says what the thing is made of: brass, dark plastic, stone and sand, leaf, or skin */
  function solid() {
    const m = new T.MeshPhysicalMaterial({ vertexColors: true, side: 2, roughness: .8, metalness: 0, clearcoat: .0001, clearcoatRoughness: .25 }), u = m.userData.u = own();
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, uG, u); s.vertexShader = vert(s.vertexShader);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO,vW,vNw;varying float vE,vS;uniform vec3 uFog,uBox,uHi,uAv;uniform float uT,uWet,uTop,uGrey,uLit,uHeat,uScan,uWarmX,uHk,uSkin,uTx,uFh;uniform sampler2D uPic;float gM,gL,gR,gW,gK,gH;vec2 gC;vec3 gB;\n${NOISE}\n${HIDE}`)
      .replace('#include <color_fragment>', `vec3 K=vColor;if(uTx>.5){vec2 q=vec2((.4-vO.x)/.92,.5-vO.y/(uFh*2.5));vec4 s_=texture2D(uPic,clamp(q,.01,.99));float in_=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);K=mix(mix(vColor,uAv,.85),s_.rgb,s_.a*in_);}
K=pow(max(K,0.),vec3(1.65))*1.08;float lu_=dot(vColor,vec3(.33)),sat=max(vColor.r,max(vColor.g,vColor.b))-min(vColor.r,min(vColor.g,vColor.b));
gL=clamp(vS*6.,0.,1.)*(1.-step(.5,uSkin));gM=step(.2,vColor.r-vColor.b)*step(vColor.g,.62)*step(.5,vColor.r)*step(vColor.r,.76)*step(vColor.b,.36)*(1.-step(.5,uSkin))*step(vE,.5)*(1.-gL);
gR=step(vColor.b-vColor.r,.09)*(1.-step(lu_,.27))*(1.-step(.5,uSkin))*(1.-gM)*(1.-gL)*step(vE,.3)*step(-.2,vE);gM=max(gM,step(vE,-.7)*(1.-step(.5,uSkin)));gW=0.;
if(gR>.5){float a_=fb(vO*9.),b_=ns(vO*70.),c_=ns(vO*190.);K*=.62+.9*a_;K*=.82+.3*b_;K=mix(K,K*vec3(1.25,1.08,.86),smoothstep(.45,.75,ns(vO*5.+9.))*.55);K*=.86+.26*c_;}
if(gL>.5){K*=.7+.5*ns(vO*24.);}
gK=uSkin>1.5&&vE<-90.?floor(-vE/100.):0.;gC=vec2(vS,-vE-gK*100.-1.);if(gK>.5)K=pow(max(vColor,0.),vec3(1.9))*1.05*hide(gC,gK);
if(uSkin>.9&&uSkin<1.5){vec2 q=vec2(vO.x*74.,atan(vO.y,abs(vO.z)+.001)*14.);q.x+=step(1.,mod(q.y,2.))*.5;vec2 g=fract(q)-.5;K*=.8+.3*smoothstep(.6,.05,length(g+vec2(.2,0.)));K*=.9+.2*ns(vO*30.);}
float in2=step(abs(vW.x),uBox.x)*step(abs(vW.z),uBox.z)*step(0.,vW.y);gW=uWet*in2*step(vW.y,uTop);
if(uWet>.5&&in2>.5&&gR>.5&&vNw.y>.2){float alg=smoothstep(.5,.78,fb(vO*6.+2.));float up_=step(.075,vW.y/max(uBox.y,.01));K=mix(K,vec3(.52,.44,.33)*(.6+.9*lu_),smoothstep(.35,.7,ns(vO*11.))*.6*up_);K=mix(K,vec3(.5,.12,.36)*(.7+.7*lu_),alg*.72*up_);}
if(vW.y<-.001&&gM<.5&&vE<.2)K=vec3(.062,.068,.076)*(.7+.6*fb(vO*3.))*(.85+.3*ns(vO*120.));gB=K;diffuseColor.rgb=K*(1.-clamp(vE,0.,1.)*.6);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(mix(.42,.9,gR),.55,gL),.24,gM);if(uSkin>.5)roughnessFactor=gK>.5?(gK>4.5&&gK<5.5?.3:gK>3.5&&gK<4.5?.34:gK>5.5?.4:.62):.36;if(gW>.5)roughnessFactor*=.82;if(vW.y<-.001&&gM<.5)roughnessFactor=.34;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=uSkin>.5?0.:vE<-.7?.38:gM*.82;')
      .replace('#include <normal_fragment_maps>', `{float am=gR*.55+gL*.12+(1.-gR)*(1.-gM)*(1.-step(.5,uSkin))*.03;float fq=gR>.5?30.:44.;vec3 e_=vec3(.012,0.,0.);vec3 p_=vO*fq;float n0=fb(p_);vec3 gr=vec3(fb(p_+e_.xyy*fq)-n0,fb(p_+e_.yxy*fq)-n0,fb(p_+e_.yyx*fq)-n0);if(uSkin>.9&&uSkin<1.5){vec2 q=vec2(vO.x*74.,atan(vO.y,abs(vO.z)+.001)*14.);q.x+=step(1.,mod(q.y,2.))*.5;vec2 g=fract(q)-.5;float ed=smoothstep(.62,.2,length(g+vec2(.16,0.)));gr=vec3(g*.045*ed,0.);am=.6;}normal=normalize(normal-(viewMatrix*vec4(gr,0.)).xyz*am*2.2);
if(gK>.5){float fw=max(fwidth(gC.x),fwidth(gC.y)),nr=smoothstep(.75,.18,fw);if(nr>0.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float ln=max(length(sx),length(sy))/max(fw,.001)*(gK>1.5&&gK<3.5?.5:.62);vec2 dh=vec2(dFdx(gH),dFdy(gH))*ln*nr;dh=clamp(dh,-length(sx)*1.6,length(sx)*1.6);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));}}}`)
      .replace('#include <clearcoat_normal_fragment_maps>', 'clearcoatNormal=normal;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nif(uSkin>.5)material.clearcoat=gK>.5?(gK>3.5?.45:.04):.55;if(gW>.5)material.clearcoat=max(material.clearcoat,.18);')
      .replace('#include <opaque_fragment>', `vec3 Nw=inverseTransformDirection(normal,viewMatrix);
if(gL>.5)outgoingLight+=gB*pow(max(0.,dot(-Nw,normalize(vec3(-.3,1.,.4)))),1.)*1.1*uLit;
if(gW>.5){float dp=clamp((uTop-vW.y)/max(uBox.y,.01),0.,1.),k=ca(vW.xz*7.+vW.y*1.6,uT*.8);outgoingLight+=gB*k*max(Nw.y,.08)*1.15*uLit*(1.-dp*.35);outgoingLight*=mix(vec3(1.),vec3(.74,.95,1.),dp*mix(.45,.2,min(uSkin,1.)));
vec3 rd=normalize(vW-cameraPosition);vec3 ta=(sign(rd)*vec3(uBox.x,uTop,uBox.z)+vec3(0.,0.,0.)-vW)/rd;float back=0.;{vec3 ib=-rd;vec3 t1=(vec3(uBox.x,uTop,uBox.z)*sign(ib)*vec3(1.,step(0.,ib.y),1.)-vW)/ib;back=max(0.,min(t1.x,min(t1.y,t1.z)));}float fogA=1.-exp(-back*.15);outgoingLight=mix(outgoingLight,uFog*vec3(.75,1.05,1.12)*(.35+.75*uLit)*(1.-dp*.3),fogA);outgoingLight+=vec3(.3,.05,0.)*uHeat*.16;}
if(uWarmX>-9.&&in2>.5){float w=exp(-pow((vW.x-uWarmX)*2.2,2.))*uHeat;outgoingLight+=gB*vec3(1.,.56,.22)*w*.9*max(Nw.y,.2);}
outgoingLight=mix(outgoingLight,pow(max(vColor,0.),vec3(2.2))*mix(.5,2.6,uLit),clamp(vE,0.,1.));
{vec3 v_=normalize(cameraPosition-vW);float pu=.55+.45*sin(uT*3.2);outgoingLight=mix(outgoingLight,uHi,uHk*(.14+.3*pu));outgoingLight+=uHi*uHk*pow(1.-abs(dot(Nw,v_)),2.)*1.2;}
#include <opaque_fragment>`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
{float g_=dot(gl_FragColor.rgb,vec3(.3,.55,.15));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(g_)*vec3(.62,.74,.82)*.8,uGrey);
if(uScan<1.){float y=vW.y/max(uBox.y,.01),k=uScan*1.35-.1;if(y>k){float gr=step(.93,fract(vW.y*22.))+step(.96,fract((vW.x+vW.z)*14.));gl_FragColor=vec4(vec3(.25,.85,1.)*(.12+gr*.5),.35+gr*.4);}gl_FragColor.rgb+=vec3(.4,.95,1.)*exp(-pow((y-k)*18.,2.));}}`);
      s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvNw=normalize(mat3(modelMatrix)*normal);');
    }; m.customProgramCacheKey = () => 'twin-solid'; return m;
  }
  function depthM(u) { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uT: uG.uT }, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aE;uniform float uT,uSwim,uF,uSway;\n#define SWAY').replace('#include <begin_vertex>', MOVE); }; m.customProgramCacheKey = () => 'twin-depth'; return m; }
  /* the glass itself, almost nothing except what it reflects */
  function glass() { const m = new T.MeshPhysicalMaterial({ color: '#dff6ff', roughness: .02, metalness: 0, transparent: true, opacity: .07, depthWrite: false, side: 2, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: .02 }); m.userData.u = own(); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\nfloat sp_=dot(gl_FragColor.rgb,vec3(.33));float hs_=smoothstep(.45,1.3,sp_);gl_FragColor.rgb=mix(uFog*vec3(.7,1.1,1.25)*(.4+.7*uLit),gl_FragColor.rgb,hs_);gl_FragColor.a=.085+hs_*.4;').replace('#include <common>', '#include <common>\nuniform vec3 uFog;uniform float uLit;'); Object.assign(s.uniforms, { uFog: uG.uFog, uLit: uG.uLit }); }; m.customProgramCacheKey = () => 'twin-glass'; return m; }
  /* the water's skin: ripples that bend the reflection, brighter where you look along it */
  function water() { const m = new T.MeshPhysicalMaterial({ color: '#8fd6e8', roughness: .06, metalness: 0, transparent: true, opacity: .35, depthWrite: false, side: 2, envMapIntensity: 1.5 }), u = m.userData.u = own(); m.onBeforeCompile = s => { Object.assign(s.uniforms, uG, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform float uT,uLit,uHk;uniform vec3 uHi;\n${NOISE}`).replace('#include <normal_fragment_maps>', '{vec2 q=vW.xz;float t=uT*.55,e=.02;\n#define HH(p) (ns(vec3((p)*8.,t))+ns(vec3((p)*17.+4.,t*1.6))*.45)\nfloat a=HH(q);vec3 g=vec3(HH(q+vec2(e,0.))-a,0.,HH(q+vec2(0.,e))-a);normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*.55*(gl_FrontFacing?1.:-1.));}').replace('#include <opaque_fragment>', '#include <opaque_fragment>\nfloat fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);gl_FragColor.rgb=mix(gl_FragColor.rgb,uHi,uHk*.5);gl_FragColor.a=clamp(.16+fr*.6+dot(gl_FragColor.rgb,vec3(.33))*.2*uLit,0.,.85);'); }; m.customProgramCacheKey = () => 'twin-water'; return m; }
  const flat = () => { const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: 2, toneMapped: false }); m.userData.u = own(); return m; };
  const MK = { solid, glass, water, flat, add: () => { const m = flat(); m.blending = T.AdditiveBlending; return m; }, tint: () => { const m = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: 2, toneMapped: false }); m.userData.u = own(); return m; } };
  function render() {
    const W = cv.width, H = cv.height; if (!W || !H || !U.uV) return; if (R.domElement.width !== W || R._w !== W || R._h !== H) { R.setSize(W, H, false); R._w = W; R._h = H; }
    const asp = W / H; cam.fov = (asp < 1 ? .98 : .72) * 180 / Math.PI; cam.aspect = asp; cam.updateProjectionMatrix(); inv.fromArray(U.uV); cam.matrixWorldInverse.multiplyMatrices(cam.projectionMatrixInverse, inv); cam.matrixWorld.copy(cam.matrixWorldInverse).invert();
    const v3 = (u, a) => a && u.value.set(a[0], a[1], a[2]); for (const n of ['uT', 'uWet', 'uTop', 'uGrey', 'uHeat', 'uScan', 'uWarmX', 'uAsp']) uG[n].value = U[n] ?? uG[n].value; uG.uLit.value = U.uLit ?? 1; uG.uAsp.value = asp; v3(uG.uFog, U.uFog); v3(uG.uBox, U.uBox);
    const wet = U.uWet > 0, L = uG.uLit.value; sun.position.set(wet ? -.55 : -1.3, 4.2, wet ? 1.1 : 1.9); sun.intensity = (wet ? 4.4 : 3.6) * (.25 + .8 * L); sun.color.set(wet ? '#f4fbff' : '#fff2dd'); sky.intensity = (wet ? .6 : .85) + .55 * L; fillL.intensity = wet ? 1.1 : 1.35; fillL.color.set(wet ? '#a9d6ea' : '#cfe0ea'); rim.color.set(wet ? '#bfeaff' : '#ffd9a4'); rim.intensity = (wet ? 1.1 : .5) + .6 * L; S.environmentIntensity = .6 + .45 * L;
    const dome = !wet && U.uWarmX > -9 ? U.uHeat : 0; spot.intensity = dome * 2.3; spot.position.set(U.uWarmX || 0, uG.uBox.value.y * 1.12, 0); spot.target.position.set(U.uWarmX || 0, 0, .02);
    const n = {}; for (const k in pool) for (const q of pool[k]) q.visible = false; let ord = 0;
    for (const d of list) {
      if (d.mode > 2.5) continue; const kind = d.mode > 1.5 ? d.a > .2 ? 'water' : 'glass' : d.add ? 'add' : d.blend && d.a < .99 ? d.hk > .3 ? 'tint' : 'flat' : 'solid', i = n[kind] = (n[kind] ?? -1) + 1, P = pool[kind] ||= []; let q = P[i];
      if (!q) { q = P[i] = new T.Mesh(new T.BufferGeometry(), MK[kind]()); q.matrixAutoUpdate = false; q.frustumCulled = false; if (kind === 'solid') { q.castShadow = q.receiveShadow = true; q.customDepthMaterial = depthM(q.material.userData.u); } S.add(q); }
      q.visible = true; q.geometry = geo(d.b); q.matrix.fromArray(d.m); q.matrixWorld.copy(q.matrix); q.renderOrder = kind === 'solid' ? 0 : ++ord; const u = q.material.userData.u; u.uSwim.value = d.sw; u.uF.value = d.f; u.uSway.value = d.sy; u.uSkin.value = d.sk || (d.sw ? 1 : 0); v3(u.uHi, d.hi); u.uHk.value = d.hk; u.uTx.value = d.tx && d.tx.im ? 1 : 0; if (d.tx && d.tx.im) { if (!d.tx.t) { d.tx.t = new T.Texture(d.tx.im); d.tx.t.flipY = false; d.tx.t.needsUpdate = true; } u.uPic.value = d.tx.t; u.uFh.value = d.fh; v3(u.uAv, d.av); }
      if (kind === 'solid') { const tr = uG.uScan.value < 1; if (q.material.transparent !== tr) { q.material.transparent = tr; q.material.needsUpdate = true; } } else if (kind === 'tint') { q.material.color.setRGB(...d.hi); q.material.opacity = d.a * .6; } else if (kind === 'flat' || kind === 'add') { q.material.opacity = d.a; }
    }
    R.render(S, cam);
  }
  load().then(start).catch(e => { console.warn('3D', e); giveUp(); });
  return pass;
};
})();
