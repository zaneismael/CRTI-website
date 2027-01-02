/* gate.js — The Citadel opens here. Any "Join The Citadel" button, and the Citadel Raven mark on every page, opens the living citadel over the page.
   The great raven sits on the keep and every raven flies back to it. People, places and matches are invented until real members join.
   Uses CITNET (the citadel), JOINNET.ST (niches and example matches) and PLUS.JOIN (the form). */
(() => {
'use strict';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, MARK = 'img/citadel-raven.svg';


/* ---------- the pop-up ---------- */
const CITY = { 'Lisbon': [-9.1, 38.7], 'Toronto': [-79.4, 43.7], 'Osaka': [135.5, 34.7], 'Phoenix': [-112, 33.4], 'Cape Town': [18.4, -33.9], 'Vienna': [16.4, 48.2], 'Halifax': [-63.6, 44.6], 'Vancouver': [-123.1, 49.3], 'Bergen': [5.3, 60.4], 'Amman': [36, 31.9], 'Lexington': [-84.5, 38], 'Utrecht': [5.1, 52.1], 'Portugal': [-8.2, 39.6], 'Japan': [138, 36.2], 'South Africa': [24, -29], 'São Paulo': [-46.6, -23.6], 'Munich': [11.6, 48.1], 'Boston': [-71.1, 42.4], 'Nine countries': [78, 21], 'South Korea': [127.8, 36.5], 'Edinburgh': [-3.2, 55.9], 'Ottawa': [-75.7, 45.4], 'Hamilton': [-79.9, 43.2], 'Mississauga': [-79.6, 43.6], 'Milan': [9.2, 45.5], 'Manila': [121, 14.6], 'Penang': [100.3, 5.4], 'Rotterdam': [4.5, 51.9], 'Calgary': [-114.1, 51], 'Dahab': [34.5, 28.5], 'Cozumel': [-86.9, 20.5] };
/* one row per JOINNET.ST entry, in its order: kind on the form, hardware or service page, its name */
const TO = [['individual', 'remora', 'REMORA'], ['individual', 'draco', 'DRACO'], ['individual', 'divers', 'REMORA DiveBot'], ['individual', 'companions', 'the horse, bird and pet concepts'], ['business', 'colossus', 'REMORA Colossus'], ['vet', 'vets', 'RavenWard'], ['pro', 'spora', 'the Culture Kit'], ['lawyer', 'hammurabi', 'HAMMURABI OS'], ['doctor', 'doctors', 'RavenWard for doctors'], ['student', 'spora', 'the Culture Kit'], ['business', 'shop', 'the kits in the Shop'], ['pro', 'divers', 'REMORA DiveBot']];
/* the page someone is on already says who they probably are */
const PAGE = { remora: 0, fishkeepers: 0, tank: 0, marine: 6, draco: 1, marsh: 1, herp: 1, divers: 2, dives: 2, navy: 11, defence: 11, companions: 3, colossus: 4, desktop: 4, vets: 5, wardmatch: 5, spora: 6, lab: 6, universities: 6, hammurabi: 7, doctors: 8 }, KINDS = { vet: 5, doctor: 8, student: 9, business: 10, lawyer: 7, pro: 11 };
/* who you are, and the example each one opens */
const AM = [['An individual', 0], ['A vet', 5], ['A doctor', 8], ['A student', 9], ['Another professional', 11], ['A business', 10]], LIFE = [['Fish', 0], ['Reptiles', 1], ['Diving', 2], ['Horses and pets', 3]], KN = { individual: 'An individual', business: 'A business', vet: 'A vet', doctor: 'A doctor', student: 'A student' }, am = i => KN[TO[i][0]] || 'Another professional';
let D = null, R = null, me = -1, run = 0, hot = -1, info = 0, tm = [];
const $ = q => D.querySelector(q), ST = () => window.JOINNET.ST, later = (f, ms) => tm.push(setTimeout(f, ms)), stopAll = () => { tm.forEach(clearTimeout); tm = []; };
const you = () => ({ id: 'you', lon: Math.max(-170, Math.min(175, -new Date().getTimezoneOffset() / 4)), lat: 40, tone: 'gold', name: 'You', label: true });
const pts = k => [you(), ...ST()[me].m.map((m, i) => { const c = CITY[m[1]] || [20 + i * 30, 10]; return { id: 'm' + i, lon: c[0], lat: c[1], tone: 'aqua', name: m[0], sub: m[1], label: i < k }; })];
const chips = () => `<div class="gt-c" role="group" aria-label="Who you are"><a class="gt-look" href="#network" data-gt="look">I just want to look</a>${AM.map(x => `<button type="button" data-gt="me:${x[1]}">${x[0]}</button>`).join('')}</div>`;
const joinBtn = '<button type="button" class="go" data-gt="join">Join The Citadel</button>';
function panel() {
  if (info) return `<h2 id="gt-h">This is the Citadel Raven</h2><p>It is one app and one network. The app reads your instruments. The ravens carry only what you choose to share, and bring back what other members already learned.</p><p>REMORA, DRACO, DiveBot, RavenWard and the rest all report here, so what one of them learns can help the others.</p><div class="gt-r">${joinBtn}<button type="button" data-gt="back">Choose who you are</button></div>`;
  if (me < 0) return `<p class="gb-s"><i aria-hidden="true"></i><b>Now open.</b><span>Looking around needs no account</span></p><h2 id="gt-h">Every raven flies back to The Citadel</h2><p>Look around, or say who you are and watch the ravens find the people who can help.</p>${chips()}<div class="gt-r">${joinBtn}</div>`;
  const x = ST()[me];
  return `<button type="button" class="gt-b" data-gt="back">${am(me)} <u>Change</u></button>${TO[me][0] === 'individual' ? `<div class="gt-c" role="group" aria-label="Example">${LIFE.map(l => `<button type="button" data-gt="me:${l[1]}" aria-pressed="${l[1] === me}">${l[0]}</button>`).join('')}</div>` : ''}<h2 id="gt-h">${['A raven takes your record in', 'The Citadel looks for your match', 'Three people can help', 'The answer comes home'][run]}</h2><p class="gt-q">“${x.add}”</p><div class="gt-l">${x.m.map((m, i) => `<button type="button" data-gt="m:${i}" class="${run > 1 && hot >= i || run === 3 ? 'on' : ''}" ${run > 1 && hot >= i || run === 3 ? '' : 'disabled'}><strong>${m[2]}%</strong><span><b>${m[0]}</b>${m[1]}</span></button>`).join('')}</div><p class="gt-a ${run === 3 ? 'on' : ''}">${run === 3 ? x.r : ''}</p><div class="gt-r">${joinBtn}<a class="btn" href="#${TO[me][1]}">See ${TO[me][2]}</a></div>`;
}
const draw = f => { $('.gt-p').innerHTML = panel() + '<p class="gt-n">People, places and matches are examples. These matches are invented to show the idea.</p>'; if (f) $(f)?.focus({ preventScroll: true }); };
function pick(i) {
  stopAll(); me = i; info = 0; run = 0; hot = -1; R.idle(false); R.clear(); draw('.gt-b'); R.set(pts(0), 'you');
  if (calm) { run = 3; R.set(pts(3), 'you'); return draw('.gt-b'); }
  const up = () => { const k = D.contains(document.activeElement) && document.activeElement.dataset.gt; draw(k && `[data-gt="${k}"]`); };
  later(() => R.add('you'), 700); later(() => { run = 1; up(); pulse(); }, 3400);
  [0, 1, 2].forEach(k => later(() => { run = 2; R.set(pts(k), 'm' + k); R.add('m' + k, 1); later(() => { hot = k; R.set(pts(k + 1), 'm' + k); up(); R.add('m' + k, 0, 300); }, 2400); }, 4100 + k * 2900));
  later(() => { R.set(pts(3), 'you'); R.add('you', 1, 500); }, 13400); later(() => { run = 3; up(); $('.gt-p').scrollTop = 9999; pulse(); R.set(pts(3), null); more(); }, 16400);
}
const more = () => { let k = 0; const go = () => { if (!D.open || me < 0) return; R.add(['m0', 'm1', 'm2', 'you'][k % 4], k % 8 > 3); k++; later(go, 1100); }; go(); };
const pulse = () => { R.mark.classList.remove('hit'); void R.mark.offsetWidth; R.mark.classList.add('hit'); };
const reset = () => { stopAll(); me = -1; info = 0; R.clear(); R.set([], null); R.idle(true); draw(); };
function make() {
  D = document.createElement('dialog'); D.className = 'gt'; D.setAttribute('aria-labelledby', 'gt-h');
  D.innerHTML = '<div class="gt-g"></div><div class="gt-p"></div><button type="button" class="gt-x" data-gt="x" aria-label="Close The Citadel">Close</button>'; document.body.append(D); 
  D.addEventListener('close', () => { stopAll(); R && R.idle(false); document.documentElement.classList.remove('gt-on'); });
  D.addEventListener('click', e => {
    if (e.target.closest('a[href^="#"]')) return D.close();
    const b = e.target.closest('[data-gt]'); if (!b) return; const [k, v] = b.dataset.gt.split(':');
    if (k === 'x') D.close(); if (k === 'back') { reset(); $('.gt-c a').focus({ preventScroll: true }); } if (k === 'me') pick(+v); if (k === 'join') form();
    if (k === 'm') { stopAll(); run = 3; R.set(pts(3), 'm' + v); R.add('m' + v); draw(`[data-gt="m:${v}"]`); const m = ST()[me].m[v]; $('.gt-a').innerHTML = `<b>Why you matched:</b> ${m[4].join('. ')}.`; }
  });
}
function open(i = -1) {
  if (!D) make(); if (D.open) return; D.showModal(); document.documentElement.classList.add('gt-on');
  if (!R) { R = window.CITNET.mount($('.gt-g'), { shift: (w, h) => w > 860 ? -.17 : 0 }); R.mark.addEventListener('click', () => { stopAll(); me = -1; info = 1; R.clear(); R.set([], null); pulse(); R.idle(true); draw('[data-gt=join]'); }); }
  i < 0 ? (reset(), $('.gt-c a').focus({ preventScroll: true })) : pick(i);
}
/* from the globe to the form, already filled in with who they said they are */
function form() {
  if (me >= 0) { window.PLUS.JOIN.set(TO[me][0]); window.JOINNET.pickAt(me, TO[me][0]); } D.close();
  if (location.hash === '#join') dispatchEvent(new Event('hashchange')); else location.hash = 'join';
  setTimeout(() => document.querySelector('.jn')?.scrollIntoView({ block: 'start' }), 60);
}
const member = () => !!window.AUTH?.user || /account/i.test(document.getElementById('joinb')?.textContent || '');
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#join"]'); if (!a || a.dataset.plainjoin || D && D.contains(a) || member() || e.metaKey || e.ctrlKey) return;
  e.preventDefault(); const k = KINDS[a.dataset.join], p = PAGE[location.hash.slice(1)]; open(k ?? p ?? -1);
}, true);

/* ---------- the Citadel Raven on every page ---------- */
const seal = document.createElement('button'); seal.type = 'button'; seal.className = 'gt-seal'; seal.setAttribute('aria-label', 'Citadel Raven: open The Citadel'); seal.innerHTML = `<img src="${MARK}" alt=""><span>The Citadel</span>`; seal.onclick = () => open(PAGE[location.hash.slice(1)] ?? -1); document.body.append(seal);
const where = () => { seal.hidden = /^#(join|desk|addesk)$/.test(location.hash); }; addEventListener('hashchange', where); where();
if (location.hash === '#join') setTimeout(() => { if (location.hash === '#join' && !member()) open(); }, 1200);

document.head.append(Object.assign(document.createElement('style'), { textContent: `.gb-s{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;justify-self:start;align-self:flex-start;margin:0;padding:8px 18px 8px 14px;border-radius:22px;border:1px solid #e2b769;background:#0a1016c7;font-size:16px;line-height:1.3;color:#f4dcae!important;box-shadow:0 0 34px #e2b76938}.gb-s b{color:#fff3d6;font-weight:600}.gb-s i{width:10px;height:10px;border-radius:50%;background:#ffc46b;animation:gb-s 2.4s ease-out infinite}@keyframes gb-s{0%{box-shadow:0 0 0 0 #ffc46bb0}80%,100%{box-shadow:0 0 0 16px #ffc46b00}}@media(prefers-reduced-motion:reduce){.gb-s i{animation:none}}
.gt-on{overflow:hidden}
dialog.gt{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:radial-gradient(60% 70% at 34% 52%,#0c2a31,#080b0f 72%);color:#f0eadc;overflow:hidden}
dialog.gt[open]{display:block;animation:gt-in .35s ease-out}dialog.gt::backdrop{background:#04060a}
.gt-g.cn{position:absolute;inset:0;height:100%}.gt[open] .gt-g{animation:gt-pop 1.1s cubic-bezier(.16,1,.3,1)}.gt[open] .gt-p{animation:gt-up .7s .15s cubic-bezier(.16,1,.3,1) backwards}.gt .cn-r{right:auto;left:22px}
@keyframes gt-rise{from{transform:translateY(60px);opacity:0}}@keyframes gt-in{from{opacity:0}}@keyframes gt-pop{from{transform:scale(1.12);opacity:0}}@keyframes gt-up{from{transform:translateX(46px);opacity:0}}
.gt-p{position:absolute;z-index:4;inset-inline-end:clamp(16px,3.4vw,56px);top:50%;translate:0 -50%;width:min(470px,40vw);max-height:calc(100dvh - 150px);overflow:auto;scrollbar-width:thin;scrollbar-color:#8a6a3a #0000;padding:30px;border-radius:26px;background:linear-gradient(160deg,#16262fb8,#080e14d9);-webkit-backdrop-filter:blur(22px) saturate(1.35);backdrop-filter:blur(22px) saturate(1.35);border:1px solid #e2b76952;box-shadow:0 34px 90px #000b,inset 0 1px 0 #ffffff29,0 0 70px #2fa9b41f;display:flex;flex-direction:column;align-items:stretch;gap:18px}.gt-p>*{flex:none}.gt h2{font-size:clamp(27px,2.5vw,38px);line-height:1.08;margin:0}.gt p{margin:0;color:#c9c5ba;max-width:46ch}
.gt-c{display:flex;flex-wrap:wrap;gap:8px}.gt button,.pro .gt button{color:#f0eadc}.gt-c .gt-look{display:inline-flex;align-items:center;border-radius:99px;min-height:44px;padding:8px 18px;background:#f0eadc;color:#14100a!important;text-decoration:none;font-weight:600}.gt-c [aria-pressed=true],.pro .gt-c [aria-pressed=true]{border-color:#e2b769!important;background:#e2b76933!important}.gt-c button,.pro .gt-c button{border:1px solid #454a50;border-radius:99px;min-height:44px;padding:8px 16px;background:#ffffff0f;font-weight:500;transition:background .2s,border-color .2s,transform .2s}.gt-c button:hover,.pro .gt-c button:hover{border-color:#e2b769;background:#e2b76926;transform:translateY(-1px)}
.gt-r{display:flex;flex-wrap:wrap;gap:10px}.pro .gt .go,.gt .go{background:linear-gradient(180deg,#f0cd88,#c99a4c);border-color:#f0cd88;color:#17120a;box-shadow:0 6px 26px #e2b76940}.gt .btn{color:#f0eadc;border-color:#5b5a55}
.pro .gt .gt-b,.gt .gt-b{border:0;background:none;padding:0;min-height:44px;align-self:flex-start;color:#e2b769;font-weight:500;gap:10px}.gt .gt-q{font-size:19px;color:#f0eadc;border-inline-start:3px solid #e2b769;padding-inline-start:14px}
.gt-l{display:grid;gap:8px}.gt-l button,.pro .gt-l button{display:grid;grid-template-columns:66px minmax(0,1fr);gap:12px;align-items:center;justify-content:stretch;text-align:start;width:100%;border:1px solid #2c3138;border-radius:14px;background:#ffffff0d;padding:10px 14px;font-weight:400;min-height:62px}.gt-l button:disabled{opacity:.32}.gt-l strong{font-size:23px;font-weight:600;color:#6fe6f0}.gt-l span{color:#bbb7ac;font-size:15px}.gt-l b{display:block;color:#f0eadc;font-weight:600;font-size:16px}.pro .gt-l .on:hover{border-color:#6fe6f0}
.gt .gt-a{min-height:4.8em;color:#f0eadc}.gt .gt-n{font-size:14px;color:#a3a097}
.pro .gt .gt-x,.gt .gt-x{position:absolute;top:16px;inset-inline-end:18px;z-index:5;min-height:44px;background:#0a1016b3;backdrop-filter:blur(12px);border:1px solid #6b5a3a;border-radius:99px;padding:8px 20px}
.pro .gt-seal,.gt-seal{position:fixed;z-index:8;inset-inline-end:18px;bottom:18px;min-height:56px;padding:5px 18px 5px 6px;gap:10px;border-radius:99px;border:1px solid #a67c43;background:#0b0e12;color:#f4dcae;font-weight:600;box-shadow:0 6px 24px #000a}.gt-seal[hidden]{display:none}.gt-seal img{width:44px;height:44px;display:block}
@media(max-width:860px){.gt-g.cn{height:56dvh;bottom:auto}.gt-p{inset:auto 0 0;top:auto;translate:none;width:auto;height:56dvh;max-height:none;border-radius:26px 26px 0 0;border-width:1px 0 0;padding:20px 18px 24px;gap:12px}.gt[open] .gt-p{animation-name:gt-rise}.gt h2{font-size:26px}.gt-mark,.pro .gt-mark{width:56px;height:56px;padding:4px}.gt .gt-a{min-height:0}.gt .gt-a:empty{display:none}.gt-r{position:sticky;bottom:-24px;margin:0 -18px;padding:12px 18px;background:#0a1117f2}.gt-seal span{display:none}.pro .gt-seal,.gt-seal{padding:5px;inset-inline-end:12px;bottom:12px}}
@media(max-height:760px) and (min-width:861px){.gt-p{gap:12px;padding:22px 26px;max-height:calc(100dvh - 110px)}}
@media(prefers-reduced-motion:reduce){dialog.gt[open],.gt[open] .gt-g,.gt-p,.gt-mark.hit{animation:none}}` }));
window.GATE = { open };
})();
