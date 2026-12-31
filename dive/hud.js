/* What a diver would see through the REMORA DiveBot™ goggles.
   Three layers: the sea (sea.js), the projected display (drawn here on a 2D canvas), and one shader that joins them the way
   an eye would see it: curved light on wet glass, inside a mask whose edges are too close to focus on.
   It runs the same situational assistant as the BCD's control panel, and answers are picked with two buttons on the remote.
   A demonstration with simulated readings. No goggles have been built. */
import { createSea } from './sea.js';
import { mountPanel } from './panel.js';
import { parse } from './hardware.js';
import { Vision, practiceEyes, label, WARNING } from './vision.js';

const FACE = '"Saira Semi Condensed","IBM Plex Sans",system-ui,sans-serif', TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => 1 - (1 - clamp(x)) ** 3, mix = (a, b, k) => a + (b - a) * k;
const FRAG = `precision highp float; varying vec2 uv; uniform sampler2D sea, hud, halo; uniform vec2 res; uniform float t, deep, heat;
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
/* the lens opening: below zero is glass, above is mask. The nose pocket pushes up from below */
float lens(vec2 p, float a){ float tall = step(a,1.); vec2 r = vec2(a*mix(.476,.482,tall), mix(.468,.478,tall)); float nose = exp(-pow(p.x/mix(.165,.1,tall),2.))*mix(.2,.075,tall); r.y -= p.y<0. ? nose : 0.; float n = mix(3.1,5.5,tall); return pow(pow(abs(p.x)/r.x,n)+pow(abs(p.y)/r.y,n),1./n)-1.; }
vec3 water(vec2 u, float blur, float fringe){ vec2 d = u-.5; vec3 c = vec3(0.); for(int i=0;i<9;i++){ float a = float(i)*2.4, r = sqrt(float(i)/9.)*blur; vec2 o = vec2(cos(a),sin(a))*r/vec2(res.x/res.y,1.); c.r += texture2D(sea,u+o+d*fringe).r; c.g += texture2D(sea,u+o).g; c.b += texture2D(sea,u+o-d*fringe).b; } return c/9.; }
void main(){ float a = res.x/res.y; vec2 p = (uv-.5)*vec2(a,1.); float r2 = dot(p,p)/(.25*(a*a+1.)), f = lens(p,a);
  /* water beads and mist cling to the rim of the glass */
  vec2 q = p*46., id = floor(q), fr = fract(q)-.5; float rn = h21(id), band = smoothstep(-.15,-.02,f)*step(f,.02)*smoothstep(.35,.7,n2(p*3.+4.)); vec2 off = (vec2(h21(id+7.),h21(id+13.))-.5)*.5; float rad = .1+.24*h21(id+3.), bd = length(fr-off)/rad, bead = step(1.-band*.5,rn)*smoothstep(1.,.86,bd);
  vec2 u = .5+(uv-.5)*(.93+.07*r2); u += bead*(fr-off)*-.09; float edge = smoothstep(-.28,.05,f);
  vec3 c = water(u, .0009+edge*.016, .0035+edge*.008);
  vec3 bloom = vec3(0.); for(int i=0;i<10;i++){ float an=float(i)*2.4, r=.02+.075*sqrt(float(i)/10.); vec3 s = texture2D(sea,u+vec2(cos(an),sin(an))*r/vec2(a,1.)).rgb; bloom += max(s-.42,0.); } c += bloom*.16;
  /* grade: water eats red first, shadows go deep, and a torch gives a little colour back */
  float torch = exp(-dot(p-vec2(.04,-.16),p-vec2(.04,-.16))*6.5); c = c*c*(1.35-.35*c)*1.2; float l = dot(c,vec3(.3,.59,.11)); float beam = torch*smoothstep(.35,1.,deep); c = mix(vec3(l),c,mix(.88,.42+.4*beam,deep)); c *= mix(vec3(1.),vec3(.3,.66,.95),deep*(1.-.55*beam)); c *= mix(1.,.5+.75*beam,deep); c = mix(c, vec3(.004,.035,.062), deep*.45*smoothstep(-.32,.12,p.y)*(1.-smoothstep(.25,.5,p.y)*.4)); c += vec3(.012,.03,.038)*deep; c = c*(1.+.16*n2(p*2.2+vec2(t*.05,t*.03))*deep);
  float snow = 0.; for(int i=0;i<3;i++){ float s = 9.+float(i)*9.; vec2 g = p*s+vec2(sin(t*.2+float(i))*.6,t*(.12+.07*float(i))), gi = floor(g); float k = h21(gi+float(i)*31.); vec2 o = vec2(h21(gi+2.),h21(gi+5.))-.5; snow += step(.86,k)*smoothstep(.055+.05*k,.0,length(fract(g)-.5-o*.7))*(.05+.09*torch); } c += snow*vec3(.75,.95,1.);
  c += bead*vec3(.05,.085,.09)*(.5+.9*smoothstep(.55,1.,bd)); c = mix(c, vec3(.10,.17,.19)*(.5+l), band*.5*n2(p*5.+2.)*smoothstep(-.12,.0,f)); c *= 1.-.5*smoothstep(.45,1.15,r2);
  { vec2 sun = p-vec2(.16,.95); float an = atan(sun.x,-sun.y), sh = n2(vec2(an*9.+t*.05,t*.06))*n2(vec2(an*23.-t*.04,4.)); c += vec3(.25,.72,.82)*sh*exp(-length(sun)*1.15)*(1.15-.6*deep)*step(f,.03); } /* sunlight coming down through the water */
  /* the display: light only. It bends with the lens, splits a little at the edges and dims what is behind it */
  vec2 hu = .5+(uv-.5)*(1.+.035*(r2-.45)); vec2 e = (uv-.5)*.0011; vec4 H = texture2D(hud,hu); vec3 light = vec3(texture2D(hud,hu+e).r,H.g,texture2D(hud,hu-e).b); vec4 gl = vec4(0.), wide = vec4(0.); for(int i=0;i<8;i++){ float an=float(i)*.7854; vec2 o=vec2(cos(an),sin(an))/vec2(a,1.); gl += texture2D(halo,hu+o*.0012); wide += texture2D(halo,hu+o*.012); } gl/=8.; wide/=8.;
  float flick = .97+.03*sin(t*47.)*sin(t*13.); c *= 1.-clamp(gl.a*.55+wide.a*.6+H.a*.3,0.,.7); c += (light*1.1+gl.rgb*.5+wide.rgb*.34)*flick;
  c += vec3(.5,.18,.04)*heat*.1*smoothstep(-.3,.0,f)*step(f,0.);
  /* the mask itself, soft because it is a few centimetres from the eye */
  float m = smoothstep(-.035,.06,f), grainy = n2(p*160.)*.5+n2(p*60.)*.5; vec3 rub = vec3(.011,.014,.016)*(.7+.6*grainy); float lip = exp(-pow((f-.055)/.028,2.)); rub += lip*(mix(vec3(.02,.085,.1),vec3(.14,.06,.02),heat)*(.4+.9*smoothstep(-.2,.5,p.y))); rub += exp(-pow((f-.17)/.02,2.))*vec3(.016,.02,.022); rub *= 1.-.55*smoothstep(.1,.5,f); c = mix(c,rub,m);
  c += (h21(uv*res+fract(t)*91.)-.5)*.026; gl_FragColor = vec4(pow(max(c,0.),vec3(.94)),1.); }`;

function lensPass(canvas) {
  const G = canvas.getContext('webgl', { antialias: false, alpha: false }); if (!G) return null;
  const sh = (k, src) => { const s = G.createShader(k); G.shaderSource(s, src); G.compileShader(s); if (!G.getShaderParameter(s, G.COMPILE_STATUS)) throw Error(G.getShaderInfoLog(s)); return s; }, P = G.createProgram();
  G.attachShader(P, sh(G.VERTEX_SHADER, 'attribute vec2 a; varying vec2 uv; void main(){ uv = a*.5+.5; gl_Position = vec4(a,0.,1.); }')); G.attachShader(P, sh(G.FRAGMENT_SHADER, FRAG)); G.linkProgram(P); G.useProgram(P);
  G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer()); G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW); G.enableVertexAttribArray(0); G.bindAttribLocation(P, 0, 'a'); G.vertexAttribPointer(G.getAttribLocation(P, 'a'), 2, G.FLOAT, false, 0, 0);
  const U = (n) => G.getUniformLocation(P, n), u = Object.fromEntries(['res', 't', 'deep', 'heat', 'sea', 'hud', 'halo'].map((n) => [n, U(n)])); G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, true); G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tx = [0, 1, 2].map((i) => { const x = G.createTexture(); G.activeTexture(G.TEXTURE0 + i); G.bindTexture(G.TEXTURE_2D, x); for (const [k, v] of [[G.TEXTURE_MIN_FILTER, G.LINEAR], [G.TEXTURE_MAG_FILTER, G.LINEAR], [G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE]]) G.texParameteri(G.TEXTURE_2D, k, v); return x; }); G.uniform1i(u.sea, 0); G.uniform1i(u.hud, 1); G.uniform1i(u.halo, 2);
  return { draw(sea, hud, halo, t, deep, heat) { [sea, hud, halo].forEach((c, i) => { G.activeTexture(G.TEXTURE0 + i); G.bindTexture(G.TEXTURE_2D, tx[i]); G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, G.RGBA, G.UNSIGNED_BYTE, c); }); G.viewport(0, 0, canvas.width, canvas.height); G.uniform2f(u.res, canvas.width, canvas.height); G.uniform1f(u.t, t % 600); G.uniform1f(u.deep, deep); G.uniform1f(u.heat, heat); G.drawArrays(G.TRIANGLES, 0, 3); }, dispose: () => G.getExtension('WEBGL_lose_context')?.loseContext() };
}

/* One heartbeat, drawn from the rate alone. It is a picture of the number, not a medical trace */
const pulse = (x) => { const g = (c, w, a) => a * Math.exp(-(((x - c) / w) ** 2)); return g(.2, .035, .13) + g(.335, .012, -.16) + g(.37, .014, 1) + g(.405, .013, -.3) + g(.62, .06, .2); };

/* ---- the display itself: two versions of the same instrument ----
   'lens'   the vision: light across the whole mask
   'module' what a first prototype can really show: one sealed 640 x 400 near-eye display, floating at the upper right */
const ICE = '#f3fdff', AQUA = '#7fe6f4', MINT = '#8ff5cd', GOLD = '#ffc05e', CORAL = '#ff8d6c';
const pen2 = (g, u) => {
  const ink = (c, o = 1) => { g.strokeStyle = g.fillStyle = c; g.globalAlpha = clamp(o); }, line = (w) => { g.lineWidth = w * u; };
  const text = (x, y, str, size, { w = 400, al = 'left', c = ICE, o = 1, sp = 0 } = {}) => { ink(c, o); g.font = `${w} ${size * u}px ${FACE}`; try { g.letterSpacing = sp * u + 'px'; } catch { } g.textAlign = al; g.textBaseline = 'middle'; g.fillText(str, x, y); return g.measureText(str).width; };
  const seg = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const fade = (x0, x1, y, c, o, w = 1.5, both = true) => { const a = g.createLinearGradient(x0, 0, x1, 0); a.addColorStop(0, c + '00'); a.addColorStop(both ? .5 : 1, c); if (both) a.addColorStop(1, c + '00'); ink(c, o); g.strokeStyle = a; line(w); seg(x0, y, x1, y); };
  const gem = (x, y, r, c, o = 1) => { ink(c, o); g.beginPath(); g.moveTo(x, y - r * u); g.lineTo(x + r * .62 * u, y); g.lineTo(x, y + r * u); g.lineTo(x - r * .62 * u, y); g.fill(); };
  const heart = (x, y, r, c, o = 1) => { ink(c, o); const k = r * u; g.beginPath(); g.moveTo(x, y + k * .9); g.bezierCurveTo(x - k * 1.7, y - k * .15, x - k * .85, y - k * 1.25, x, y - k * .42); g.bezierCurveTo(x + k * .85, y - k * 1.25, x + k * 1.7, y - k * .15, x, y + k * .9); g.fill(); };
  const wrap = (str, size, w, max) => { g.font = `${w} ${size * u}px ${FACE}`; const rows = ['']; for (const q of str.split(' ')) { const z = (rows.at(-1) + ' ' + q).trim(); if (g.measureText(z).width > max && rows.at(-1)) rows.push(q); else rows[rows.length - 1] = z; } return rows; };
  return { ink, line, text, seg, fade, gem, heart, wrap };
};
const NSEW = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], mmss = (t) => `${Math.floor((t || 0) / 60)}:${String(Math.floor((t || 0) % 60)).padStart(2, '0')}`, near = (h) => NSEW[Math.round(h / 45) % 8];

/* The prototype screen: x, y, width, always 640 x 400 in its own units. Black is clear, because the display only adds light */
export function drawModule(g, x, y, width, s, hd = 0, t = 0) {
  const u = width / 640, P = pen2(g, u), X = (a) => x + a * u, Y = (a) => y + a * u, low = s.state === 'low', msg = s.breath !== null || s.answers || (s.talking && s.line);
  g.save(); g.beginPath(); g.rect(x, y, width, 400 * u); g.clip(); g.lineCap = 'round'; g.lineJoin = 'round';
  // heading strip
  for (let b = Math.ceil((hd - 50) / 15) * 15; b <= hd + 50; b += 15) { const a = b - hd, o = (1 - Math.abs(a) / 50) ** .6, z = (b % 360 + 360) % 360; if (Math.abs(a) > 49) continue; if (z % 45 === 0) P.text(X(320 + a * 5.4), Y(30), NSEW[z / 45], 30, { w: 600, al: 'center', o }); else { P.ink(AQUA, o * .8); P.line(3); P.seg(X(320 + a * 5.4), Y(24), X(320 + a * 5.4), Y(38)); } }
  P.gem(X(320), Y(62), 9, GOLD);
  // depth
  P.text(X(26), Y(94), 'Depth', 28, { w: 500, c: AQUA }); if (s.depth === null) P.text(X(26), Y(184), '--', 130, { w: 300 }); else { const [a, b] = s.depth.toFixed(1).split('.'), w = P.text(X(20), Y(190), a, 138, { w: 300 }); P.text(X(28) + w, Y(214), '.' + b + ' m', 48, { w: 400 }); }
  // air
  const col = low ? CORAL : MINT; P.text(X(614), Y(94), 'Air', 28, { w: 500, al: 'right', c: col }); const wb = P.text(X(614), Y(214), 'bar', 34, { w: 500, al: 'right', c: low ? CORAL : ICE }); P.text(X(604) - wb, Y(190), s.tank === null ? '--' : String(Math.round(s.tank)), 104, { w: 300, al: 'right', c: low ? CORAL : ICE });
  P.line(12); P.ink('#5d8f99', .55); P.seg(X(30), Y(274), X(610), Y(274)); const f = clamp((s.tank ?? 0) / 200), g1 = g.createLinearGradient(X(30), 0, X(610), 0); g1.addColorStop(0, low ? CORAL : AQUA); g1.addColorStop(1, low ? '#ffc09a' : MINT); if (f > .01) { P.ink(col); g.strokeStyle = g1; P.seg(X(30), Y(274), X(30 + 580 * f), Y(274)); } const rx = X(30 + 580 * s.reserve / 200); P.ink(CORAL); P.line(5); P.seg(rx, Y(258), rx, Y(290));
  // the last band: a message when there is one, the quiet numbers when there is not
  if (s.breath !== null) { const out = s.breath < 6, k = out ? 1 - s.breath / 6 : (s.breath - 6) / 4; P.text(X(26), Y(338), out ? 'Breathe out' : 'Breathe in', 48, { w: 600, c: GOLD }); P.line(12); P.ink(GOLD, .3); P.seg(X(330), Y(340), X(606), Y(340)); P.ink(GOLD); P.seg(X(330), Y(340), X(330 + 276 * clamp(k, .01)), Y(340)); }
  else if (msg) { const rows = P.wrap(s.line || '', 32, 500, 588 * u).slice(0, 2); rows.forEach((q, i) => P.text(X(320), Y((rows.length > 1 ? 326 : 344) + i * 40), q, 32, { w: 500, al: 'center' })); }
  else { P.heart(X(42), Y(343), 14 + (s.heart ? 2 * pulse(t * s.heart / 60 % 1) : 0), s.fast ? CORAL : GOLD); P.text(X(68), Y(344), s.heart === null ? '--' : String(Math.round(s.heart)), 48, { w: 400 }); P.text(X(320), Y(344), mmss(s.time), 48, { w: 400, al: 'center' }); P.text(X(614), Y(344), s.air !== null && s.air < 100 ? `${s.air} min left` : s.water === null ? '--' : `${s.water.toFixed(0)} °C`, 40, { w: 400, al: 'right' }); }
  g.restore(); g.globalAlpha = 1;
}

function painter(g) {
  let heat = 0, phase = 0, trace = [], air = 1, lost = 0, vz = 0, lastD = null;
  const buddyMark = (P, u, W, H, s, sea, dt, k) => { const b = sea.buddy(), p = sea.project(b.pos); if (!(p && p.x > .2 && p.x < .8 && p.y > .27 && p.y < .74 && s.breath === null)) { lost = 0; return; } lost = Math.min(1, lost + dt * 3); const x = p.x * W, y = p.y * H, z = clamp(330 / b.metres, 46, 110) * u, o = k * lost; P.line(2.2); P.ink(MINT, .95 * o); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x, y, z, i * TAU / 4 + .5, i * TAU / 4 + 1.07); g.stroke(); } P.text(x, y + z + 24 * u, 'Buddy', 25, { w: 500, c: MINT, o, al: 'right' }); P.text(x + 8 * u, y + z + 24 * u, `${b.metres.toFixed(0)} m`, 25, { w: 400, o }); };
  return { get heat() { return heat; }, draw(W, H, s, t, dt, sea, mode, animals = [], camera = '') {
    g.clearRect(0, 0, W, H); const tall = W < H; heat += ((s.state === 'heart' || s.state === 'low' ? 1 : s.state === 'clear' ? .75 : 0) - heat) * Math.min(1, dt * 3); if (!s.on) return;
    const u = tall ? W / 860 : Math.min(W / 1600, H / 900), P = pen2(g, u), { ink, line, text, seg, fade, gem } = P, cx = W / 2, cy = H * (tall ? .36 : .475), boot = (d) => ease((s.age - d) / .9), hd = ((sea ? sea.st.yaw * 180 / Math.PI : s.heading || 0) % 360 + 360) % 360;
    g.lineCap = 'round'; g.lineJoin = 'round';
    /* the animal nearest the middle, and any that may be venomous. While the diver needs help, only the warnings stay */
    const busy = s.breath !== null || s.state !== 'dive', far = (a) => Math.hypot(a.box[0] - .5, a.box[1] - .5), shown = animals.filter((a) => far(a) < .32).sort((a, b) => far(a) - far(b)).filter((a, i) => a.warn || i === 0 && !busy).slice(0, 3), nameOf = (a) => a.sure ? `${label(a)}, ${a.pc}%` : label(a);
    if (mode === 'module') { const w = tall ? W * .6 : Math.min(W * .34, H * .62), x = tall ? W * .5 - w * .36 : W * .845 - w, y = H * (tall ? .16 : .15), k = boot(0); if (sea) buddyMark(P, u, W, H, s, sea, dt, k); g.save(); drawModule(g, x, y, w, s, hd, t); g.restore(); const c = 16 * u, p = 18 * u, h = w * .625; line(1.5); ink(AQUA, .4 * k); for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const X = x + i * w + (i ? p : -p), Y = y + j * h + (j ? p : -p); seg(X + (i ? -c : c), Y, X, Y, X, Y + (j ? -c : c)); }
      { const a = shown.find((q) => q.warn) || shown[0]; let yy = y + h + p + 30 * u; const put = (q, size, c, o = 1) => { text(x + w, yy, q, size, { w: 500, al: 'right', c, o: o * k }); yy += size * 1.3 * u; }; if (a) { put(nameOf(a), 30, a.warn ? CORAL : ICE); if (a.warn) put(WARNING, 26, CORAL); } if (camera) put(camera, 22, AQUA, .85); } /* a corner display cannot point at the animal, so it only names it */
      g.globalAlpha = 1; return; }
    const main = heat > .5 ? '#ffd9b0' : AQUA, R = 640 * u, A = tall ? .46 : .5, rim = tall ? W * .115 : W * .108;
    /* a curved scale that fades to nothing at both ends */
    const curve = (ox, dir, r, a0, a1, w, c, o, soft = true) => { const N = 44; line(w); g.lineCap = 'butt'; for (let i = 0; i < N; i++) { const a = mix(a0, a1, i / N), b = mix(a0, a1, (i + 1.12) / N), f = soft ? Math.cos((a + b) / 2 / A * 1.45) : 1; ink(typeof c === 'function' ? c(i / N) : c, o * Math.max(0, f)); g.beginPath(); g.moveTo(ox + dir * Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(ox + dir * Math.cos(b) * r, cy + Math.sin(b) * r); g.stroke(); } g.lineCap = 'round'; };

    /* depth, left: a scale that slides past one lit point */
    { const k = boot(0), ox = rim + R, d = s.depth ?? 0, S = .05, at = (m, r) => { const a = (m - d) * S; return [ox - Math.cos(a) * r, cy + Math.sin(a) * r, a]; }, fall = (a) => Math.max(0, Math.cos(a / A * 1.45));
      curve(ox, -1, R + 9 * u, -A * k, A * k, 1.2, main, .55); curve(ox, -1, R + 9 * u, -.2 * k, .2 * k, 5, ICE, .9);
      if (s.depth !== null) for (let m = Math.max(0, Math.ceil(d - 9)); m <= d + 9; m++) { const a = (m - d) * S, o = fall(a) * k; if (o <= .02) continue; const b = m % 5 === 0, [x1, y1] = at(m, R), [x2, y2] = at(m, R - (b ? 20 : 9) * u); line(b ? 2.6 : 1.5); ink(b ? ICE : main, o * (b ? .95 : .7)); seg(x1, y1, x2, y2); if (b && Math.abs(m - d) > 2.4) { const [x, y] = at(m, R - 32 * u); if (Math.abs(y - cy + 92 * u) > 36 * u && (s.order === 'hold' || Math.abs(y - cy - 82 * u) > 34 * u)) text(x, y, String(m), 23, { o: o * .85, w: 500 }); } }
      if (s.planned && Math.abs(s.planned - d) < 9 && s.depth !== null) { const [x, y, a] = at(s.planned, R + 25 * u); gem(x, y, 10, GOLD, k * fall(a)); if (Math.abs(s.planned - d) > 2.4) { const [x2, y2] = at(s.planned, R - 32 * u); if (y2 < H * (tall ? .775 : .77) - 62 * u) text(x2 + 36 * u, y2 + 1 * u, 'planned', 21, { c: GOLD, o: k * fall(a) }); } }
      const x = rim + 32 * u; text(x + 4 * u, cy - 92 * u, 'Depth', 25, { w: 500, c: main, o: .9 * k }); if (s.depth === null) text(x, cy, '--', 100, { w: 300 }); else { const [a, b] = s.depth.toFixed(1).split('.'), w = text(x, cy, a, 126, { w: 200, o: k, sp: -2 }); text(x + w + 2 * u, cy + 27 * u, '.' + b, 50, { w: 300, o: k }); text(x + w + 56 * u, cy + 29 * u, 'm', 30, { o: .8 * k, c: main }); }
      if (s.order !== 'hold') { const n = s.order === 'down' ? 1 : -1, y = cy + 82 * u; line(2.6); for (let i = 0; i < 3; i++) { ink(ICE, k * (.2 + .8 * clamp(1 - Math.abs((t * 1.5 % 3.4) - i)))); const yy = y + n * (i - 1) * 8 * u; seg(x + 5 * u, yy - n * 4 * u, x + 15 * u, yy + n * 4 * u, x + 25 * u, yy - n * 4 * u); } text(x + 40 * u, y, n > 0 ? 'Going down' : 'Going up', 25, { o: .95 * k }); } }

    /* air, right: one ribbon of light that shortens as you breathe */
    { const k = boot(.2), ox = W - rim - R, x = W - rim - 32 * u, low = s.state === 'low', f = (s.tank ?? 0) / 200; air += (f - air) * Math.min(1, dt * 2); const B = A * .86, an = (q) => B - q * 2 * B, rq = s.reserve / 200, top = clamp(air) * k;
      curve(ox, 1, R + 9 * u, an(0), an(1), 2, '#6fa9b5', .5, false); curve(ox, 1, R + 9 * u, an(0), an(rq), 2.5, CORAL, .95 * k, false);
      const ca = low ? [255, 125, 90] : [110, 225, 245], cb = low ? [255, 190, 150] : [150, 250, 205]; if (top > .01) curve(ox, 1, R + 9 * u, an(0), an(top), 9, (i) => `rgb(${ca.map((q, j) => mix(q, cb[j], i) | 0)})`, .95, false);
      { const a = an(top), hx = ox + Math.cos(a) * (R + 9 * u), hy = cy + Math.sin(a) * (R + 9 * u); ink(ICE, k); g.beginPath(); g.arc(hx, hy, 8.5 * u, 0, TAU); g.fill(); ink(ICE, .35 * k); line(1.5); g.beginPath(); g.arc(hx, hy, 16 * u, 0, TAU); g.stroke(); }
      const ra = an(rq); ink(CORAL, k); line(3); seg(ox + Math.cos(ra) * (R - 8 * u), cy + Math.sin(ra) * (R - 8 * u), ox + Math.cos(ra) * (R + 22 * u), cy + Math.sin(ra) * (R + 22 * u)); text(ox + Math.cos(ra) * (R - 20 * u), cy + Math.sin(ra) * (R - 20 * u) + 3 * u, 'reserve', 22, { al: 'right', c: CORAL, o: k });
      const c = low ? CORAL : ICE; text(x - 4 * u, cy - 92 * u, 'Air', 25, { w: 500, al: 'right', c: low ? CORAL : main, o: .9 * k }); const wb = text(x, cy + 29 * u, 'bar', 30, { al: 'right', c: low ? CORAL : main, o: .85 * k }); text(x - wb - 9 * u, cy, s.tank === null ? '--' : String(Math.round(s.tank)), 126, { w: 200, al: 'right', c, o: k, sp: -2 }); if (s.air !== null && s.air < 100) text(x, cy + 82 * u, `${s.air} min to reserve`, 25, { al: 'right', c, o: .95 * k }); }

    /* heading, across the top. Gold marks where you are facing */
    { const k = boot(.35), half = tall ? 40 : 52, wd = (tall ? 250 : 370) * u, y0 = H * (tall ? .085 : .088), px = (a) => cx + a / half * wd, py = (a) => y0 + (a / half) ** 2 * 20 * u;
      for (let b = Math.ceil((hd - half) / 5) * 5; b <= hd + half; b += 5) { const a = b - hd, o = Math.max(0, Math.cos(a / half * 1.5)) * k, z = (b % 360 + 360) % 360; if (z % 45 === 0) text(px(a), py(a), NSEW[z / 45], z % 90 ? 25 : 33, { w: z % 90 ? 400 : 500, al: 'center', o }); else { line(z % 15 ? 1.3 : 2.2); ink(main, o * (z % 15 ? .6 : .9)); seg(px(a), py(a) - (z % 15 ? 4 : 8) * u, px(a), py(a) + (z % 15 ? 4 : 8) * u); } }
      gem(cx, y0 + 33 * u, 9, GOLD, k); text(cx, y0 + 62 * u, `${Math.round(hd) % 360}°`, 28, { w: 400, al: 'center', o: k }); }

    /* pulse, lower left; time and water, lower right */
    { const k = boot(.5), x0 = tall ? W * .135 : W * .19, y0 = H * (tall ? .775 : .77), c = s.fast ? CORAL : GOLD, wd = (tall ? 170 : 180) * u; if (s.heart !== null) phase += dt * s.heart / 60; const beat = s.heart === null ? 0 : pulse(phase % 1); trace.push([t, beat]); while (trace.length && t - trace[0][0] > 2.6) trace.shift();
      P.heart(x0 + 15 * u, y0 + 1 * u, 14 + 2.5 * beat, c, k); const w = text(x0 + 44 * u, y0, s.heart === null ? '--' : String(Math.round(s.heart)), 58, { w: 300, c: s.fast ? CORAL : ICE, o: k }); text(x0 + 54 * u + w, y0 + 11 * u, s.heart === null ? 'no signal' : 'bpm', 24, { c: main, o: .85 * k });
      const tx = x0 + 118 * u + w; line(2.2); for (let i = 1; i < trace.length; i++) { const [q0, p0] = trace[i - 1], [q1, p1] = trace[i], f = 1 - (t - q1) / 2.6; ink(c, f * f * k); seg(tx + wd * (1 - (t - q0) / 2.6), y0 - p0 * 30 * u, tx + wd * f, y0 - p1 * 30 * u); } if (trace.length && s.heart !== null) { ink(ICE, k); g.beginPath(); g.arc(tx + wd, y0 - trace.at(-1)[1] * 30 * u, 4 * u, 0, TAU); g.fill(); }
      const xr = tall ? W * .865 : W * .81; const wt = text(xr, y0, mmss(s.time), 58, { w: 300, al: 'right', o: k }); const yw = tall ? y0 + 48 * u : y0 + 4 * u, xw = tall ? xr : xr - wt - 30 * u; text(xw, yw, s.water === null ? 'water --' : `water ${s.water.toFixed(0)} °C`, 26, { al: 'right', c: main, o: .95 * k }); }

    if (sea) buddyMark(P, u, W, H, s, sea, dt, boot(.8));
    for (const a of shown) { const px = a.box[0] * W, py = a.box[1] * H, zx = clamp(a.box[2] * W / 2, 30 * u, 190 * u), zy = clamp(a.box[3] * H / 2, 30 * u, 150 * u), q = Math.min(zx, zy) * .4, c = a.warn ? CORAL : AQUA; line(2.4); ink(c, a.sure || a.warn ? .95 : .55); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) seg(px + i * zx, py + j * (zy - q), px + i * zx, py + j * zy, px + i * (zx - q), py + j * zy); text(px, py + zy + 24 * u, nameOf(a), 26, { w: 500, al: 'center', c: a.warn ? CORAL : ICE }); if (a.warn) text(px, py + zy + 54 * u, WARNING, 24, { w: 500, al: 'center', c: CORAL }); }
    if (camera) text(tall ? W * .865 : W * .81, H * (tall ? .775 : .77) + (tall ? 88 : 50) * u, camera, 22, { al: 'right', c: main, o: .85 });

    /* breathing guide: six rings that open and close like a flower. The only thing that ever enters the middle */
    if (s.breath !== null) { const c = s.breath, out = c < 6, q = out ? .5 + .5 * Math.cos(c / 6 * Math.PI) : .5 - .5 * Math.cos((c - 6) / 4 * Math.PI), y = H * (tall ? .54 : .49), r = mix(46, 78, q) * u, off = mix(10, 66, q) * u; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * .12, x1 = cx + Math.cos(a) * off, y1 = y + Math.sin(a) * off; ink(i % 2 ? '#ffc58c' : AQUA, .07 + .05 * q); g.beginPath(); g.arc(x1, y1, r, 0, TAU); g.fill(); g.globalAlpha = .6; line(1.8); g.stroke(); } { g.save(); g.translate(cx, y); g.scale(1, .42); g.translate(-cx, -y); const h = g.createRadialGradient(cx, y, 0, cx, y, 112 * u); h.addColorStop(0, '#000'); h.addColorStop(.55, 'rgba(0,0,0,.9)'); h.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.fillStyle = h; g.fillRect(cx - 112 * u, y - 112 * u, 224 * u, 224 * u); g.restore(); } line(2); ink(GOLD, .28); g.beginPath(); g.arc(cx, y, 166 * u, 0, TAU); g.stroke(); line(5); ink(GOLD); g.beginPath(); g.arc(cx, y, 166 * u, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(.002, out ? c / 6 : (c - 6) / 4)); g.stroke(); text(cx, y, out ? 'Breathe out' : 'Breathe in', 33, { w: 600, al: 'center' }); }

    /* what the assistant is saying, under the heading */
    if (s.talking && s.line) { const size = tall ? 38 : 34, rows = P.wrap(s.line, size, 400, (tall ? 600 : 640) * u), y0 = H * (tall ? .175 : .225), o = clamp(s.lineAge * 3); rows.forEach((q, i) => text(cx, y0 + i * size * 1.24 * u, q, size, { w: 400, al: 'center', o })); fade(cx - 150 * u, cx + 150 * u, y0 + (rows.length - .28) * size * 1.24 * u, GOLD, .8 * o); }

    /* two answers, matched to the two buttons on the remote */
    if (s.answers) { const y = H * (tall ? .685 : .7), gap = 46 * u; s.answers.slice(0, 2).forEach((q, i) => { const d = i ? 1 : -1, x = cx + d * gap; line(2.6); ink(GOLD); seg(x - d * 5 * u, y - 9 * u, x + d * 5 * u, y, x - d * 5 * u, y + 9 * u); text(x + d * 24 * u, y + 1 * u, q, 31, { w: 500, al: i ? 'left' : 'right' }); fade(i ? x + 24 * u : x - 24 * u, x + d * 230 * u, y + 30 * u, AQUA, .7, 1.5, false); }); }
    g.globalAlpha = 1;
  } };
}

export function mountHud(root, { bare = false } = {}) {
  root.classList.add('hd-stage'); root.innerHTML = `<div class="hd-view"><canvas class="sea"></canvas><canvas class="out" role="img" aria-label="View through the goggles: the sea, with depth, air, heading and pulse. Drag to look around."></canvas></div><div class="hd"></div>`;
  const wrap = root.firstChild, [water, out] = wrap.children, layer = document.createElement('canvas'), soft = [0, 1, 2].map(() => document.createElement('canvas')), pen = painter(layer.getContext('2d')), off = new AbortController(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let sea = null, glass = null, drag = null, seen = true, shown = true, idle = false, panel = null, mode = 'lens', fed = false, look = null; const eyes = new Vision(), clockS = () => performance.now() / 1000;
  try { glass = lensPass(out); sea = glass && createSea(water, { calm }); } catch (e) { console.warn('No 3D view', e); } if (!sea) wrap.innerHTML = '<p>This view needs a browser with 3D graphics switched on.</p>';
  out.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, sea.st.yaw, sea.st.pitch]; out.setPointerCapture(e.pointerId); }); out.addEventListener('pointermove', (e) => { if (!drag) return; sea.st.yaw = drag[2] - (e.clientX - drag[0]) * .004; sea.st.pitch = clamp(drag[3] + (e.clientY - drag[1]) * .004, -1.1, 1.1); }); for (const n of ['pointerup', 'pointercancel']) out.addEventListener(n, () => { drag = null; });
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }); io.observe(wrap); document.fonts?.load(`400 40px ${FACE}`).catch(() => {});
  const step = (sim, dt, t) => { // the drawn reef is 20 m deep, so deeper dives are scaled to it
    if (!sea || !seen || !panel || idle) return; const dpr = Math.min(wrap.clientWidth < 700 ? 1.6 : 1.5, window.devicePixelRatio || 1), W = Math.round(wrap.clientWidth * dpr), H = Math.round(wrap.clientHeight * dpr); if (!W || !H) return; if (out.width !== W || out.height !== H) { out.width = W; out.height = H; const k = Math.max(1, 1400 / Math.max(W, H)); layer.width = Math.round(W * k); layer.height = Math.round(H * k); }
    sea.st.depth = sim.depth * Math.min(1, 18.4 / sim.max); sea.st.order = sim.order; sea.st.kick = sim.kick > 1 ? .5 : 0; sea.frame(t + 3, dt); const at = clockS(); if (!fed) { look ||= practiceEyes(sea); const m = look(at, W / H); if (m) eyes.take(parse(m), at); }
    if (shown) pen.draw(layer.width, layer.height, panel.read(), t, dt, sea, mode, eyes.read(at), !fed ? 'Simulated animals' : eyes.state(at) === 'on' ? 'Test camera' : 'No picture from the camera'); else layer.getContext('2d').clearRect(0, 0, layer.width, layer.height); let from = layer; for (const c of soft) { c.width = from.width >> 1; c.height = from.height >> 1; c.getContext('2d').drawImage(from, 0, 0, c.width, c.height); from = c; } { const g = soft[1].getContext('2d'); g.globalAlpha = .6; g.drawImage(soft[2], 0, 0, soft[1].width, soft[1].height); g.globalAlpha = 1; from = soft[1]; } glass.draw(water, layer, from, t, clamp(sim.depth / 26), shown ? pen.heat : 0); };
  panel = mountPanel(root.lastChild, { bare: true, hud: true, onStep: step });
  document.addEventListener('keydown', (e) => { if (e.target.closest?.('input')) return; if (e.key === 'ArrowLeft') panel.answer(0); if (e.key === 'ArrowRight') panel.answer(1); }, { signal: off.signal });
  /* Detections from a real camera board: its hello, then each see message. null goes back to the pretend camera */
  const feed = (m) => { if (!m || m.t === 'hello') { fed = !!m?.vision; look = null; eyes.reset(); } else if (fed) eyes.take(m, clockS()); };
  return { ...panel, feed, eyes, get coaching() { return panel.coaching; }, show: (x) => { shown = x; }, view: (x) => { mode = x; }, idle: (x) => { idle = x; }, sea, dispose() { off.abort(); io.disconnect(); panel.dispose(); sea?.dispose(); glass?.dispose(); } };
}
