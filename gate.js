/* gate.js — The Citadel opens here. Any "Join The Citadel" button, and the Citadel Raven mark on every page, opens the raven globe over the page.
   The Citadel Raven sits on the crown of the globe and every raven flies back to it. People, places and matches are invented until real members join.
   Uses RAVENS (the globe), JOINNET.ST (niches and example matches) and PLUS.JOIN (the form). */
(() => {
'use strict';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, MARK = 'img/citadel-raven.svg';

const { mount, WORLD } = window.RAVENS;

/* ---------- the pop-up ---------- */
const CITY = { 'Lisbon': [-9.1, 38.7], 'Toronto': [-79.4, 43.7], 'Osaka': [135.5, 34.7], 'Phoenix': [-112, 33.4], 'Cape Town': [18.4, -33.9], 'Vienna': [16.4, 48.2], 'Halifax': [-63.6, 44.6], 'Vancouver': [-123.1, 49.3], 'Bergen': [5.3, 60.4], 'Amman': [36, 31.9], 'Lexington': [-84.5, 38], 'Utrecht': [5.1, 52.1], 'Portugal': [-8.2, 39.6], 'Japan': [138, 36.2], 'South Africa': [24, -29], 'São Paulo': [-46.6, -23.6], 'Munich': [11.6, 48.1], 'Boston': [-71.1, 42.4], 'Nine countries': [78, 21], 'South Korea': [127.8, 36.5], 'Edinburgh': [-3.2, 55.9], 'Ottawa': [-75.7, 45.4], 'Hamilton': [-79.9, 43.2], 'Mississauga': [-79.6, 43.6], 'Milan': [9.2, 45.5], 'Manila': [121, 14.6], 'Penang': [100.3, 5.4], 'Rotterdam': [4.5, 51.9], 'Calgary': [-114.1, 51], 'Dahab': [34.5, 28.5], 'Cozumel': [-86.9, 20.5] };
/* one row per JOINNET.ST entry, in its order: kind on the form, hardware or service page, its name */
const TO = [['individual', 'remora', 'REMORA'], ['individual', 'draco', 'DRACO'], ['individual', 'divers', 'REMORA DiveBot'], ['individual', 'companions', 'the horse, bird and pet concepts'], ['business', 'colossus', 'REMORA Colossus'], ['vet', 'vets', 'RavenWard'], ['pro', 'spora', 'the Culture Kit'], ['lawyer', 'hammurabi', 'HAMMURABI OS'], ['doctor', 'doctors', 'RavenWard for doctors'], ['student', 'spora', 'the Culture Kit'], ['business', 'shop', 'the kits in the Shop'], ['pro', 'divers', 'REMORA DiveBot']];
/* the page someone is on already says who they probably are */
const PAGE = { remora: 0, fishkeepers: 0, tank: 0, marine: 6, draco: 1, marsh: 1, herp: 1, divers: 2, dives: 2, navy: 11, defence: 11, companions: 3, colossus: 4, desktop: 4, vets: 5, wardmatch: 5, spora: 6, lab: 6, universities: 6, hammurabi: 7, doctors: 8 }, KINDS = { vet: 5, doctor: 8, student: 9, business: 10, lawyer: 7, pro: 11 };
let D = null, R = null, me = -1, run = 0, hot = -1, info = 0, tm = [];
const $ = q => D.querySelector(q), ST = () => window.JOINNET.ST, later = (f, ms) => tm.push(setTimeout(f, ms)), stopAll = () => { tm.forEach(clearTimeout); tm = []; };
const you = () => ({ id: 'you', lon: Math.max(-170, Math.min(175, -new Date().getTimezoneOffset() / 4)), lat: 40, tone: 'gold', name: 'You', label: true });
const pts = k => [you(), ...ST()[me].m.map((m, i) => { const c = CITY[m[1]] || [20 + i * 30, 10]; return { id: 'm' + i, lon: c[0], lat: c[1], tone: 'aqua', name: m[0], sub: m[1], label: i < k }; })];
const chips = () => `<div class="gt-c" role="group" aria-label="Who you are">${ST().map((x, i) => `<button type="button" data-gt="me:${i}" aria-pressed="${i === me}">${x.b}</button>`).join('')}</div>`;
const joinBtn = '<button type="button" class="go" data-gt="join">Join The Citadel</button>';
function panel() {
  if (info) return `<h2 id="gt-h">This is the Citadel Raven</h2><p>It is one app and one network. The app reads your instruments. The ravens carry only what you choose to share, and bring back what other members already learned.</p><p>REMORA, DRACO, DiveBot, RavenWard and the rest all report here, so what one of them learns can help the others.</p><div class="gt-r">${joinBtn}<button type="button" data-gt="back">Choose who you are</button></div>`;
  if (me < 0) return `<h2 id="gt-h">Every raven flies back to The Citadel</h2><p>Tell us who you are, and watch the ravens find the people who can help.</p>${chips()}<div class="gt-r">${joinBtn}</div>`;
  const x = ST()[me];
  return `<button type="button" class="gt-b" data-gt="back">${x.b} <u>Change</u></button><h2 id="gt-h">${['A raven takes your record in', 'The Citadel looks for your match', 'Three people can help', 'The answer comes home'][run]}</h2><p class="gt-q">“${x.add}”</p><div class="gt-l">${x.m.map((m, i) => `<button type="button" data-gt="m:${i}" class="${run > 1 && hot >= i || run === 3 ? 'on' : ''}" ${run > 1 && hot >= i || run === 3 ? '' : 'disabled'}><strong>${m[2]}%</strong><span><b>${m[0]}</b>${m[1]}. Confidence ${CITCORE.confidence(...CITCORE.BEHIND[i]).word}</span></button>`).join('')}</div><p class="gt-a ${run === 3 ? 'on' : ''}">${run === 3 ? x.r : ''}</p><div class="gt-r">${joinBtn}<a class="btn" href="#${TO[me][1]}">See ${TO[me][2]}</a></div>`;
}
const draw = f => { $('.gt-p').innerHTML = panel() + '<p class="gt-n">People, places and matches are examples. The network is not running yet.</p>'; if (f) $(f)?.focus({ preventScroll: true }); };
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
const reset = () => { stopAll(); me = -1; info = 0; R.clear(); R.set(WORLD, null); R.idle(true); draw(); };
function make() {
  D = document.createElement('dialog'); D.className = 'gt'; D.setAttribute('aria-labelledby', 'gt-h');
  D.innerHTML = '<div class="gt-g"></div><div class="gt-p"></div><button type="button" class="gt-x" data-gt="x" aria-label="Close The Citadel">Close</button>'; document.body.append(D); 
  D.addEventListener('close', () => { stopAll(); R && R.idle(false); document.documentElement.classList.remove('gt-on'); });
  D.addEventListener('click', e => {
    if (e.target.closest('a[href^="#"]')) return D.close();
    const b = e.target.closest('[data-gt]'); if (!b) return; const [k, v] = b.dataset.gt.split(':');
    if (k === 'x') D.close(); if (k === 'back') { reset(); $('.gt-c button').focus({ preventScroll: true }); } if (k === 'me') pick(+v); if (k === 'join') form();
    if (k === 'm') { stopAll(); run = 3; R.set(pts(3), 'm' + v); R.add('m' + v); draw(`[data-gt="m:${v}"]`); const m = ST()[me].m[v]; $('.gt-a').innerHTML = `<b>Why you matched:</b> ${m[4].join('. ')}.`; }
  });
}
function open(i = -1) {
  if (!D) make(); if (D.open) return; D.showModal(); document.documentElement.classList.add('gt-on');
  if (!R) { R = mount($('.gt-g'), { places: WORLD, onPick() {} }); R.mark.addEventListener('click', () => { stopAll(); me = -1; info = 1; R.clear(); R.set(WORLD, null); pulse(); R.idle(true); draw('[data-gt=join]'); }); }
  i < 0 ? (reset(), $('.gt-c button').focus({ preventScroll: true })) : pick(i);
}
/* from the globe to the form, already filled in with who they said they are */
function form() {
  if (me >= 0) { window.PLUS.JOIN.set(TO[me][0]); window.JOINNET.pickAt(me); } D.close();
  if (location.hash === '#join') dispatchEvent(new Event('hashchange')); else location.hash = 'join';
  setTimeout(() => document.querySelector('.jn')?.scrollIntoView({ block: 'start' }), 60);
}
const member = () => /account/i.test(document.getElementById('joinb')?.textContent || '');
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#join"]'); if (!a || D && D.contains(a) || member() || e.metaKey || e.ctrlKey) return;
  e.preventDefault(); const k = KINDS[a.dataset.join], p = PAGE[location.hash.slice(1)]; open(k ?? p ?? -1);
}, true);

/* ---------- the Citadel Raven on every page ---------- */
const seal = document.createElement('button'); seal.type = 'button'; seal.className = 'gt-seal'; seal.setAttribute('aria-label', 'Citadel Raven: open The Citadel'); seal.innerHTML = `<img src="${MARK}" alt=""><span>The Citadel</span>`; seal.onclick = () => open(PAGE[location.hash.slice(1)] ?? -1); document.body.append(seal);
const where = () => { seal.hidden = /^#(join|desk|addesk)$/.test(location.hash); }; addEventListener('hashchange', where); where();
if (location.hash === '#join') setTimeout(() => { if (location.hash === '#join' && !member()) open(); }, 1200);

document.head.append(Object.assign(document.createElement('style'), { textContent: `.gt-on{overflow:hidden}
dialog.gt{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:radial-gradient(60% 70% at 34% 52%,#0c2a31,#080b0f 72%);color:#f0eadc;overflow:hidden}
dialog.gt[open]{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(340px,1fr);animation:gt-in .3s ease-out}dialog.gt::backdrop{background:#04060a}
.gt-g{position:relative;min-height:0;height:100dvh}.gt[open] .gt-g{animation:gt-pop .75s cubic-bezier(.2,1.1,.3,1)}
@keyframes gt-in{from{opacity:0}}@keyframes gt-pop{from{transform:scale(.45);opacity:0}}
.gt-p{align-self:center;max-height:100dvh;overflow:auto;padding:76px clamp(20px,4vw,64px) 32px clamp(8px,1vw,20px);display:flex;flex-direction:column;align-items:stretch;gap:18px}.gt-p>*{flex:none}.gt h2{font-size:clamp(28px,3vw,44px);line-height:1.08;margin:0}.gt p{margin:0;color:#c9c5ba;max-width:46ch}
.gt-c{display:flex;flex-wrap:wrap;gap:8px}.gt button,.pro .gt button{color:#f0eadc}.gt-c button,.pro .gt-c button{border:1px solid #454a50;border-radius:99px;min-height:44px;padding:8px 16px;background:#0d1116;font-weight:500}.gt-c button:hover,.pro .gt-c button:hover{border-color:#e2b769}
.gt-r{display:flex;flex-wrap:wrap;gap:10px}.pro .gt .go,.gt .go{background:#d0a865;border-color:#d0a865;color:#17120a}.gt .btn{color:#f0eadc;border-color:#5b5a55}
.pro .gt .gt-b,.gt .gt-b{border:0;background:none;padding:0;min-height:44px;align-self:flex-start;color:#e2b769;font-weight:500;gap:10px}.gt .gt-q{font-size:19px;color:#f0eadc;border-inline-start:3px solid #e2b769;padding-inline-start:14px}
.gt-l{display:grid;gap:8px}.gt-l button,.pro .gt-l button{display:grid;grid-template-columns:66px minmax(0,1fr);gap:12px;align-items:center;justify-content:stretch;text-align:start;width:100%;border:1px solid #2c3138;border-radius:8px;background:#0d1116;padding:10px 14px;font-weight:400;min-height:62px}.gt-l button:disabled{opacity:.32}.gt-l strong{font-size:23px;font-weight:600;color:#6fe6f0}.gt-l span{color:#bbb7ac;font-size:15px}.gt-l b{display:block;color:#f0eadc;font-weight:600;font-size:16px}.pro .gt-l .on:hover{border-color:#6fe6f0}
.gt .gt-a{min-height:4.8em;color:#f0eadc}.gt .gt-n{font-size:14px;color:#a3a097}
.pro .gt .gt-x,.gt .gt-x{position:absolute;top:16px;inset-inline-end:18px;z-index:5;min-height:44px;background:#0d1116;border:1px solid #454a50;border-radius:4px}
.pro .gt-seal,.gt-seal{position:fixed;z-index:8;inset-inline-end:18px;bottom:18px;min-height:56px;padding:5px 18px 5px 6px;gap:10px;border-radius:99px;border:1px solid #a67c43;background:#0b0e12;color:#f4dcae;font-weight:600;box-shadow:0 6px 24px #000a}.gt-seal[hidden]{display:none}.gt-seal img{width:44px;height:44px;display:block}
@media(max-width:860px){dialog.gt[open]{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,46dvh) minmax(0,1fr)}.gt-g{height:46dvh}.gt-p{align-self:stretch;max-height:none;padding:14px 18px 24px;gap:12px}.gt h2{font-size:26px}.gt-mark,.pro .gt-mark{width:56px;height:56px;padding:4px}.gt .gt-a{min-height:0}.gt .gt-a:empty{display:none}.gt-r{position:sticky;bottom:-24px;margin:0 -18px;padding:12px 18px;background:#080b0f}.gt-seal span{display:none}.pro .gt-seal,.gt-seal{padding:5px;inset-inline-end:12px;bottom:12px}}
@media(max-height:760px) and (min-width:861px){.gt-p{gap:12px;padding-top:66px}}
@media(prefers-reduced-motion:reduce){dialog.gt[open],.gt[open] .gt-g,.gt-mark.hit{animation:none}}` }));
window.GATE = { open, mount, WORLD };
})();
