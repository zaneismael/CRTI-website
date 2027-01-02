/* The Citadel contributor: sign up, add knowledge or live sensor data, get matched, and see what your part comes to.
   HONESTY RULE: nothing is collected or paid today. The dashboard is a calculation from the visitor's own numbers, with the working shown.
   The 30% pool is the planned figure on the #share page. Change both together. */
window.CONTRIB = (() => {
'use strict';
const { POOL, NOTE, RATE, FULL, value } = window.CITCORE, OTHERS = 50; // points: 1 for each usable day of live data, 5 for each checked note. OTHERS is an assumed average contributor.
const N = {
  fish: ['Fish and corals', 'REMORA™ sensors', 'Temperature, water level and leaks, day and night', 'Someone whose reef had the same bad week'],
  rept: ['Reptiles and amphibians', 'DRACO™ sensors', 'Basking heat, the cool end and humidity', 'A keeper of the same species, one shed ahead of you'],
  dive: ['Diving', 'REMORA DiveBot™ sensors', 'Depth and water temperature, dive by dive', 'A diver who knows the same water'],
  horse: ['Horses', 'EQUIRA™ girth band, a concept', 'Heart rate, stride and skin temperature', 'An owner whose horse had the same quiet sign'],
  bird: ['Birds', 'RAVIARY™ smart perch, a concept', 'Weight and visits, with nothing strapped on', 'A keeper of the same species'],
  pet: ['Cats and dogs', 'Light collar, a concept', 'Movement, rest and scratching', 'An owner who has seen the same change'],
  solar: ['Solar power', 'Citadel Solar, a concept', 'Panel output, minute by minute', 'An owner with the same roof and the same weather'],
  vet: ['Vets', 'RavenWard™ case notes', 'Signs, findings and what happened next, with names removed', 'A vet abroad who has met this case'],
  know: ['Knowledge only', 'RavenForge™ programs, or your own notes', 'Guides, breeding notes, photos and corrections', 'Someone with the question you can answer']
};
/* simulated live readings: name, middle, swing, decimals, unit */
const LIVE = { fish: ['Water', 25.1, .2, 1, ' °C'], rept: ['Basking spot', 38.4, .5, 1, ' °C'], dive: ['Water at 12 m', 14.6, .3, 1, ' °C'], horse: ['Heart rate', 35, 2, 0, ' bpm'], bird: ['Weight on the perch', 412, 1, 0, ' g'], pet: ['Rest today', 11.2, .1, 1, ' hours'], solar: ['Output', 3.4, .2, 1, ' kW'] };
let tick = 0;
const reading = (k, t) => { const [, m, w, d, u] = LIVE[k]; return (m + w * Math.sin(t * .7 + m)).toFixed(d) + u; };
const LEVEL = [[0, 'Newcomer', 'A free account and a private record of your own'], [25, 'Contributor', 'Matching with people who share your question'], [100, 'Steady contributor', 'Compare your readings with similar homes, with names removed'], [300, 'Keystone', 'Your name on findings you helped with, if you want it, and first try of new sensors']];
const S = { n: 'fish', kits: 1, weeks: 12, good: 80, notes: 4, people: 500, match: 1, train: 0 };
let el;
const num = (x, d = 0) => x.toLocaleString('en-CA', { maximumFractionDigits: d }), cash = x => '$' + x.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/* the whole sum, in one place */
function sum(s) {
  const live = s.n === 'know' ? 0 : s.kits * s.weeks * 7 * s.good / 100, mine = live + s.notes * NOTE, all = mine + Math.max(0, s.people - 1) * OTHERS;
  const share = all ? mine / all : 0;
  return { live, mine, share, value: value(mine, s.people) };
}
const css = `<style>
.cq{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:clamp(22px,3.5vw,48px);margin-top:24px;align-items:start}
.cq-f,.cq-d{display:grid;gap:18px;align-content:start}
.cq-d{border:1px solid #5a4a2c;border-radius:10px;padding:clamp(20px,3vw,34px);background:linear-gradient(160deg,#17191d,#0d0f12)}
.cq-k{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 26px}
.cq-k div{display:grid;gap:2px}.cq-k b{font-size:clamp(28px,3.4vw,42px);font-weight:500;line-height:1.05}.cq-k span{color:var(--mut)}
.cq-k .hi b{color:var(--sea)}
.cq input[type=range]{width:100%}
.cq-f label b{font-weight:600}
.cq-l{list-style:none;margin:0!important;padding:0!important}
.cq-l li{border-top:1px solid var(--line);padding:11px 0;display:grid;gap:2px;color:var(--mut)}.cq-l li b{font-weight:600}
.cq-l li.on,.cq-l li.on b{color:var(--ink)}.cq-l em{font-style:normal;color:var(--sea);font-size:15px}
.cq-n{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:26px;margin-top:22px}
.cq-n section{border-top:1px solid #5a4a2c;padding-top:14px;display:grid;gap:5px;align-content:start}.cq-n h3,.cq-n p{margin:0}
.cq-r{display:grid}.cq-r b{font-size:30px;font-weight:500;line-height:1.15;color:var(--sea);font-variant-numeric:tabular-nums}.cq-r span{color:var(--mut);font-size:15px}
@media(max-width:820px){.cq{grid-template-columns:minmax(0,1fr)}}
@media(max-width:380px){.cq-k{grid-template-columns:minmax(0,1fr)}}
</style>`;
const slide = (k, t, min, max, step, unit) => `<label>${t}: <b id="cb-v-${k}">${unit(S[k])}</b><input type="range" data-cb="${k}" min="${min}" max="${max}" step="${step}" value="${S[k]}"></label>`;
const U = { kits: x => num(x), weeks: x => `${x} weeks`, good: x => `${x}%`, notes: x => num(x), people: x => num(x) };
function board() {
  const r = sum(S), x = N[S.n], lv = LEVEL.filter(l => r.mine >= l[0]).length - 1, next = LEVEL[lv + 1];
  return `<p class="mut" style="margin:0">Example dashboard</p><h3 style="margin:0;font-size:28px">${LEVEL[lv][1]}, ${x[0].toLowerCase()}</h3>
  <div class="cq-k"><div class="hi"><b>${num(r.share * 100, 2)}%</b><span>your part of this niche</span></div><div class="hi"><b>${S.train ? cash(r.value) : 'Off'}</b><span>${S.train ? 'approximate value for training professional AI' : 'AI training. You have not said yes'}</span></div><div><b>${num(r.live)}</b><span>usable days of live data</span></div><div><b>${num(S.notes)}</b><span>checked notes and guides</span></div></div>
  <p style="margin:0">${S.match ? `<b>Matching is on.</b> We would look for: ${x[3][0].toLowerCase() + x[3].slice(1)}.` : '<b>Matching is off.</b> No one is shown to you, and you are shown to no one.'}</p>
  <ul class="cq-l">${LEVEL.map((l, i) => `<li class="${i <= lv ? 'on' : ''}"><b>${l[1]}</b><span>${l[2]}</span>${i <= lv ? '<em>Yours</em>' : ''}</li>`).join('')}</ul>${next ? `<p class="s mut" style="margin:0">${num(Math.ceil(next[0] - r.mine))} more points to reach ${next[1]}.</p>` : ''}
  <details><summary>How this is worked out</summary><p>One point for each usable day of live data, and ${NOTE} for each checked note. You have ${num(r.mine)} points. We assume every other contributor has ${OTHERS}.</p><p>The value is an example, not a market price. We assume a buyer pays $${RATE.toFixed(2)} a point once a niche has ${num(FULL)} contributors, and less while it is smaller, because a bigger niche teaches a model more. ${POOL * 100}% goes back to its contributors.</p></details>`;
}
function draw() {
  const know = S.n === 'know';
  el.innerHTML = `<div class="cq"><div class="cq-f"><label>Your niche<select data-cb="n">${Object.entries(N).map(([k, v]) => `<option value="${k}" ${k === S.n ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label><p style="margin:0"><b>${N[S.n][1]}.</b> ${N[S.n][2]}.</p>
  ${know ? '' : slide('kits', 'Sensor kits running', 1, 20, 1, U.kits) + slide('weeks', 'Time shared', 1, 52, 1, U.weeks) + slide('good', 'Readings good enough to use', 10, 100, 5, U.good)}${slide('notes', 'Checked notes and guides', 0, 100, 1, U.notes)}${slide('people', 'Contributors in this niche', 10, 1000, 10, U.people)}
  <label class="c"><input type="checkbox" data-cb="match" ${S.match ? 'checked' : ''}> <span>Match me with people who can help, or whom I can help</span></label>
  <label class="c"><input type="checkbox" data-cb="train" ${S.train ? 'checked' : ''}> <span>Yes, my shared records may help train an AI model, for a share of what it earns</span></label></div><div class="cq-d" id="cb-d">${board()}</div></div>`;
}
const niches = () => `<div class="cq-n">${Object.entries(N).map(([k, v]) => `<section><h3>${v[0]}</h3>${LIVE[k] ? `<p class="cq-r"><b data-live="${k}">${reading(k, 0)}</b><span>${LIVE[k][0]}, simulated</span></p>` : '<p class="cq-r"><b>People</b><span>Shared by hand, not by sensor</span></p>'}<p><b>${v[1]}</b></p><p class="mut">${v[2]}.</p></section>`).join('')}</div>`;
const html = () => `${css}<div class="w band stack" id="contribute"><h2>Give what you know. Get back more than you gave.</h2><p style="font-size:19px">There is no one general Citadel. It is divided into niches, and the more people contribute to yours, the more each contribution can be worth. You sign up free, share knowledge or connect a sensor, and the network matches you with people who need it, or who have what you need.</p>
<ol class="steps">${[['Sign up', 'Free, with your own private record from the first day.'], ['Contribute', 'Write what you know, or connect a sensor that records live, day and night.'], ['Get matched', 'Meet the person with your problem, or your answer. Switch it off whenever you like.'], ['See your part', 'Your dashboard shows your share, your benefits and an estimated value.']].map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol>
<h2>Your contributor dashboard</h2><p>Move the controls and watch your part change.</p><div id="cbx"></div><p class="s mut">An example with your numbers, not a forecast or an offer. The dashboard is not live yet, no data has been sold and nothing is paid today. For most people the value would be small. The help you get back is the main reason to join.</p>
<h2>Live data from every niche</h2><p>A written note says what happened once. A sensor shows the hours before and after, which is why live data can be more useful for research and for training AI. Wherever a sensor can run live, we plan one. Our kits are in testing, and the horse, bird, cat and dog, and solar devices are concepts.</p>${niches()}
<h2>You stay in charge</h2><dl><div><dt>Nothing is shared by default</dt><dd>You choose what to share. Names and exact places are removed first.</dd></div><div><dt>Training AI is a separate yes</dt><dd>Joining does not include it. You can say no and keep every other benefit.</dd></div><div><dt>Changed your mind?</dt><dd>Switch it off, and your records are left out of all later training. A model that has already learned cannot fully unlearn, so we tell you before each use.</dd></div><div><dt>Human health data</dt><dd>Never sold, and never used in this program. That includes a diver’s heart rate and breathing.</dd></div><div><dt>Organizations with a custom build</dt><dd>Their opt-in is strictly for research. Their data is never sold or used to train models for sale.</dd></div></dl>
<div class="row"><a class="btn go" href="#join">Join The Citadel</a><a class="btn" href="#network">Find your niche</a><a class="btn" href="#share">How the share works</a><a class="btn" href="#testers">Test a sensor</a></div></div>`;
function mount() {
  el = document.getElementById('cbx'); if (!el) return; draw();
  clearInterval(tick); let t = 0; const L = [...document.querySelectorAll('[data-live]')];
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) tick = setInterval(() => { if (!L[0]?.isConnected) return clearInterval(tick); t++; for (const x of L) x.textContent = reading(x.dataset.live, t); }, 1600);
  el.oninput = e => {
    const k = e.target.dataset.cb; if (!k) return; e.stopPropagation();
    if (k === 'n') { S.n = e.target.value; draw(); el.querySelector('select').focus({ preventScroll: true }); return; }
    if (e.target.type === 'checkbox') { S[k] = e.target.checked ? 1 : 0; } else { S[k] = +e.target.value; document.getElementById('cb-v-' + k).textContent = U[k](S[k]); }
    const open = el.querySelector('details').open; document.getElementById('cb-d').innerHTML = board(); el.querySelector('details').open = open;
  };
}
return { sum, html, mount, page: () => `<section class="bx" style="padding-top:20px">${window.CONTRIBAS.html()}${window.TOOLS.softly()}${window.TOOLS.strip()}${html()}</section>` };
})();
