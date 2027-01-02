/* The Citadel Exchange: people who own data, software or knowledge get a rough value, list it, and The Citadel's AI looks for buyers who train models.
   HONESTY RULE: a demonstration. Nothing is listed, matched or paid today, and every buyer shown is invented.
   FEE is a planned figure. Change it here only. Values start at a few cents a record, based on what buyers have paid. Never a promise of a sale. */
window.EXCHANGE = (() => {
'use strict';
const FEE = .15;
const C = window.CITCORE, { RARE, DOCS } = C || { RARE: [['Easy to find', .5], ['Some exists', 1], ['Hard to find', 1.6]], DOCS: [['No notes yet', .4], ['Partly explained', .7], ['Fully explained', 1]] };
const SELL = C ? C.NICHES.filter(n => n.sell) : [];
/* where the record comes from, for each niche: a CRTI device, or a program */
const FISH = [['Water', 25.1, .2, 1, ' °C'], ['pH', 8.1, .02, 2, ''], ['Salinity', 35, .1, 1, ' ppt']], REPT = [['Warm end', 31.2, .4, 1, ' °C'], ['Cool end', 24.6, .3, 1, ' °C'], ['Humidity', 62, 2, 0, '%']], MORE = { horse: [['Stride', 96, 3, 0, ' a minute'], ['Skin', 33.4, .2, 1, ' °C']], bird: [['Visits', 14, 1, 0, '']], pet: [['Steps', 6240, 40, 0, '']], solar: [['Best panel', 402, 6, 0, ' W'], ['Weakest panel', 371, 6, 0, ' W']], dive: [['Depth', 12.1, .6, 1, ' m']], pharm: [['Hours in range', 24, 0, 0, '']], chem: [['Bench', 22.4, .2, 1, ' °C']], math: [['Length', .8, 0, 2, ' m']], cult: [['Hours in', 24, 0, 0, ' h']] };
function source(id) {
  const n = SELL.find(x => x.id === id), D = C.devices(id), T = C.tools(id), h = T.find(x => !x.soft), p = T.find(x => x.soft);
  if (D.length) { const std = D.findIndex(d => d.id === 'standard'); if (std > 0) D.unshift(...D.splice(std, 1)); } /* Nano reads no pH or salinity, so where both fit, show Standard */
  if (D.length) return { name: D[0].name, soft: false, sig: id === 'dive' ? [n.live, ...MORE.dive] : /marsh|scout/.test(D[0].id) ? REPT : id === 'breed' ? [n.live, ['pH', 7.2, .02, 2, ''], ['Humidity', 78, 2, 0, '%']] : D[0].id === 'nano' ? FISH.slice(0, 1) : FISH };
  if (h) return { name: h.name, soft: false, sig: h.w ? h.w[0] : [n.live, ...(MORE[id] || [])] };
  return { name: p ? p.name : 'your own notes', soft: true, sig: [] };
}
/* s: { id, units, weeks, good, rare, docs } */
function est(s) {
  const src = source(s.id), made = src.soft ? s.units * s.weeks * 5 : s.units * s.weeks * 7, use = made * s.good / 100, p = src.soft ? C.NOTEP : C.DAYP;
  return { src, made, use, p, all: src.soft ? made : made * 1440, v: C.worth(use, p, s.rare, s.docs) };
}
const S = { id: 'auto', units: 1, weeks: 26, good: 85, rare: 1, docs: 1, own: 0, ok: 0, step: 0, pick: 0 };
let el, tick = 0;
const cash = x => '$' + x.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), num = x => Math.round(x).toLocaleString('en-CA'), low = s => /^(AI|DRACO|REMORA)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
const worth = C ? C.worth : null, split = C ? C.split : null;
/* invented buyers for one niche, strongest first */
const match = id => { const n = SELL.find(x => x.id === id); return [[`One of the ${low(n.buyer)}`, `Training: ${low(n.ai)}`, 'Strong match'], [`Another ${low(C.account(id).title)}`, 'Comparing your records with their own work', 'Good match'], ['A university team', 'Checking a finding against real records', 'Possible match']]; };
const css = `<style>
.xc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(22px,3.5vw,48px);margin-top:22px;align-items:start}
.xc>div{display:grid;gap:16px;align-content:start}
.xc-o{border-radius:10px;background:#f0eadc;padding:clamp(20px,3vw,34px)}
.xc-o p,.xc-o h3,.xc-o b,.xc-o span,.xc-o li,.xc-o summary{color:#17120a!important;margin:0}
.xc-o .v{font-size:clamp(34px,4.6vw,56px);line-height:1.05;font-weight:500}
.xc-o button:not(.go){color:#17120a!important;background:transparent!important;border-color:#17120a66!important}
.xc-o button:disabled{opacity:.5}
.xc-b{display:grid;gap:3px;border-top:1px solid #17120a33;padding:12px 0}
.xc-s{display:flex;height:14px;border-radius:7px;overflow:hidden;gap:2px}.xc-s i{background:#7d5a1a}.xc-s i+i{background:#17120a}
#exchange .xc-l{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;border:1px solid #3a444b;border-radius:14px;background:radial-gradient(120% 90% at 50% 0,#123640,#0b1115 66%);padding:16px 18px}.xc-l p{grid-column:1/-1;margin:0;color:#cfe3e8;font-size:16px}.xc-l p b{color:#fff}.xc-l div{display:grid;gap:2px}.xc-l small{color:#b4cbd1;font-size:15px}.xc-l strong{font-size:clamp(19px,2.200vw,27px);font-weight:500;color:#8ff5cd;font-variant-numeric:tabular-nums;white-space:nowrap}
.xc input[type=range]{width:100%}.xc-t{display:grid;margin:4px 0 0}.xc-t div{display:flex;justify-content:space-between;gap:18px;border-top:1px solid #17120a2e;padding:9px 0}.xc-t b{font-variant-numeric:tabular-nums;text-align:end}.xc-o svg{width:100%;display:block}.xc-o svg text{font:500 13px "IBM Plex Sans",sans-serif;fill:#4b3d20}
@media(max-width:820px){.xc{grid-template-columns:minmax(0,1fr)}}
</style>`;
/* value over a year: the shaded band is the range, the line is the middle, the dot is where you are now */
function chart() {
  const W = 480, H = 170, V = w => est({ ...S, weeks: w }).v, top = Math.max(.1, V(52).high), X = w => 8 + w / 52 * (W - 16), Y = v => H - 24 - v / top * (H - 44), P = k => Array.from({ length: 27 }, (_, i) => `${X(i * 2).toFixed(1)},${Y(i ? V(i * 2)[k] : 0).toFixed(1)}`), now = est(S).v;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Estimate over one year. At ${S.weeks} weeks it is about ${cash(now.mid)}, and at 52 weeks about ${cash(V(52).mid)}."><path d="M${P('high').join('L')}L${P('low').reverse().join('L')}Z" fill="#a67c43" opacity=".32"/><path d="M${P('mid').join('L')}" fill="none" stroke="#6b4a17" stroke-width="3"/><path d="M8 ${H - 24}H${W - 8}" stroke="#17120a55"/><path d="M${X(S.weeks)} ${Y(now.mid)}V${H - 24}" stroke="#17120a" stroke-dasharray="4 4"/><circle cx="${X(S.weeks)}" cy="${Y(now.mid)}" r="7" fill="#17120a" stroke="#f0eadc" stroke-width="2"/><text x="8" y="${H - 6}">Start</text><text x="${X(26)}" y="${H - 6}" text-anchor="middle">26 weeks</text><text x="${W - 8}" y="${H - 6}" text-anchor="end">52 weeks</text><text x="${W - 8}" y="14" text-anchor="end">up to ${cash(V(52).high)}</text></svg>`;
}
function out() {
  const e = est(S), v = e.v, ready = S.own && S.ok, B = match(S.id), b = B[S.pick] || B[0], x = split(v.mid);
  if (S.step === 1) return `<p>Examples of who might want it</p>${B.map((y, i) => `<div class="xc-b"><b>${y[0]}</b><span>${y[1]}. ${y[2]}.</span><div class="row"><button type="button" data-xc="pick:${i}">See this offer</button></div></div>`).join('')}<p class="s">Invented buyers. They see a description, not your data and not your name.</p><div class="row"><button type="button" data-xc="step:0">Back to my estimate</button></div>`;
  if (S.step === 2) return `<p>${b[0]} offers</p><p class="v">${cash(v.mid)}</p><div class="xc-s" role="img" aria-label="You keep ${cash(x.you)}. CRTI keeps ${cash(x.fee)}."><i style="flex:${1 - FEE}"></i><i style="flex:${FEE}"></i></div><p><b>You keep ${cash(x.you)}.</b> CRTI keeps ${cash(x.fee)}, which is ${FEE * 100}%, for finding the buyer and handling the sale.</p><p>They get permission to use a copy, for one named purpose. You still own the original and can sell to others.</p><div class="row"><button type="button" class="go" data-xc="step:3">Accept the offer</button><button type="button" data-xc="step:1">Look at others</button></div>`;
  if (S.step === 3) return `<p class="v">Sold. ${cash(x.you)} is yours.</p><p>In the finished system, both sides would sign, the buyer would pay, and only then would the copy be released. You would see what it was used for.</p><div class="row"><button type="button" class="go" data-xc="step:0">Start again</button></div><p class="s">A demonstration. No money moved.</p>`;
  return `<p>Estimated value of this record</p><p class="v">${cash(v.low)} to ${cash(v.high)}</p>${chart()}<div class="xc-t"><div><span>${e.src.soft ? 'Files read' : 'Readings taken'}</span><b>${num(e.all)}</b></div><div><span>${e.src.soft ? 'Checked and usable' : 'Good days of data'}</span><b>${num(e.use)}</b></div><div><span>Starting price for ${e.src.soft ? 'one checked note' : 'a day of one device'}</span><b>${cash(e.p)}</b></div></div><div class="row"><button type="button" class="go" data-xc="step:1" ${ready ? '' : 'disabled'}><img src="img/citadel-raven.svg" alt="" width="28" height="28" style="width:28px;height:28px;flex:none;background:#0b0d10;border-radius:50%;margin-inline-end:9px">Let Raven find who might want it</button></div>${ready ? '' : '<p class="s">First confirm that it is yours and that no one else’s details are in it.</p>'}<details><summary>How this is worked out</summary><p>We count ${cash(e.p)} for ${e.src.soft ? 'each checked note of about 100 words' : 'each good day from one device'}, times ${RARE[S.rare][1]} for how rare it is, times ${DOCS[S.docs][1]} for how well it is explained. The range is half to one and a half times that.</p><p>For comparison, one picture library licensed its archive for AI at 2 to 4 US cents a picture, and one broker put text at about a tenth of a US cent a word (<a href="https://www.inc.com/reuters/inside-big-techs-underground-race-to-buy-ai-training-data.html" target="_blank" rel="noopener">Reuters, 2024</a>). Nobody publishes a price for home readings, so that part is our own cautious starting point.</p></details>`;
}
const pick = (k, t, a) => `<label>${t}<select data-xf="${k}">${a.map((x, i) => `<option value="${i}" ${S[k] === i ? 'selected' : ''}>${x[0]}</option>`).join('')}</select></label>`;
const U = { units: x => num(x), weeks: x => `${x} ${x === 1 ? 'week' : 'weeks'}`, good: x => x + '%' };
const slide = (k, t, a, b, st) => `<label>${t}: <b id="xc-${k}">${U[k](S[k])}</b><input type="range" data-xf="${k}" min="${a}" max="${b}" step="${st}" value="${S[k]}"></label>`;
const val = (x, t) => (x[1] + x[2] * Math.sin(t * .8 + x[1])).toFixed(x[3]).replace(/^(\d+)(\d{3})$/, '$1,$2') + x[4];
const livebox = t => { const s = source(S.id); return `<p>${s.soft ? `Reading through <b>${s.name}</b>, a program` : `Reading from <b>${s.name}</b>, a device`}</p>${(s.soft ? [['Files read', 41 + t, 0, 0, ''], ['Points found', 9 + Math.floor(t / 4), 0, 0, ''], ['Checked by you', 7 + Math.floor(t / 5), 0, 0, '']] : s.sig).map(x => `<div><small>${x[0]}</small><strong>${val(x, t)}</strong></div>`).join('')}<p class="s" style="font-size:15px">Simulated. Nothing is read from you or your device.</p>`; };
function draw() {
  const n = SELL.find(x => x.id === S.id), src = source(S.id), G = [...new Set(SELL.map(x => x.group))];
  el.innerHTML = `<div class="xc"><div><label>What do you do?<select data-xf="id">${G.map(g => `<optgroup label="${g}">${SELL.filter(x => x.group === g).map(x => `<option value="${x.id}" ${x.id === S.id ? 'selected' : ''}>${C.account(x.id).title}</option>`).join('')}</optgroup>`).join('')}</select></label><div class="xc-l" id="xc-l">${livebox(0)}</div><p style="margin:0"><b>What you would be selling:</b> ${low(n.add)}.</p>
  ${slide('weeks', 'Time recorded', 1, 52, 1)}${slide('units', src.soft ? 'People using it' : 'Devices running', 1, 20, 1)}${slide('good', src.soft ? 'Files good enough to use' : 'Readings good enough to use', 10, 100, 5)}${pick('rare', 'How rare is it?', RARE)}${pick('docs', 'Is it explained well enough for a stranger to use?', DOCS)}
  <label class="c"><input type="checkbox" data-xf="own" ${S.own ? 'checked' : ''}> <span>I made it, or I own the right to sell it</span></label><label class="c"><input type="checkbox" data-xf="ok" ${S.ok ? 'checked' : ''}> <span>It holds no one else’s personal or health details</span></label></div><div class="xc-o" id="xc-o">${out()}</div></div>`;
}
const html = () => `${css}<div class="w band stack" id="exchange"><h2>You own it. Now see what it could be worth.</h2><p style="font-size:19px">Your device or program is already keeping a record of your work. Choose what you do, and see an estimate of that record: how much there is, how good it is, and what it could sell for. One person’s record is worth cents. Buyers want many people’s together.</p><div id="xcx"></div>
<h2>The AI that connects people also connects buyers</h2><ol class="steps">${[['It learns what you have', 'From the description you approve, never from your private records.'], ['It looks for a real need', 'Teams that train models say what is missing. The AI compares the two.'], ['It explains the match', 'You see who asks, what they want to train, and why it fits.'], ['You say yes or no', 'To each buyer and each use. Nothing is offered or sold without your answer. No reply means no.']].map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol>
<h2>Who buys records like these, and why</h2><dl><div><dt>To train a model</dt><dd>For example, an assistant that warns fish farms about bad water.</dd></div><div><dt>To test a model</dt><dd>Checking an AI against real records it has never seen.</dd></div><div><dt>To improve a product</dt><dd>An equipment maker learning how heaters and pumps behave in real homes.</dd></div><div><dt>To study a question</dt><dd>A university comparing many tanks or habitats.</dd></div><div><dt>Anything else</dt><dd>The AI can suggest a new use. You are told what it is, and it needs its own yes.</dd></div></dl><h2>Fair rules for both sides</h2><dl><div><dt>You own it first</dt><dd>You keep ownership after a sale. The buyer gets permission to use a copy, on terms you both sign.</dd></div><div><dt>Our part</dt><dd>${FEE * 100}% of a completed sale is planned. If you sell nothing, you pay nothing.</dd></div><div><dt>Not the same as the shared pool</dt><dd>Here you sell your own work under your own price. In the <a href="#share">shared pool</a>, many people’s animal records are used together, and 30% of that income goes back to them.</dd></div><div><dt>Never for sale</dt><dd>Human health data, personal details, locations of wild animals, and anything from an organization’s private build.</dd></div></dl>
<p class="s mut">A planned service, shown as a demonstration. No buyer has joined, nothing is for sale here yet, and a sale is never promised. The terms need legal and tax review before the first one.</p><div class="row"><a class="btn go" href="#join">Join The Citadel</a><a class="btn" href="#for-data-analyst">For data analysts</a><a class="btn" href="#contribute">See your contributions</a></div></div>`;
function mount(v) {
  el = document.getElementById('xcx'); if (!el) return; S.step = 0; const m = /^worth-(\w+)$/.exec(v || ''); if (m && SELL.some(n => n.id === m[1])) S.id = m[1]; draw();
  clearInterval(tick); let t = 0; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) tick = setInterval(() => { const l = document.getElementById('xc-l'); if (!l) return clearInterval(tick); if (!document.hidden) l.innerHTML = livebox(++t); }, 1700);
  el.oninput = e => {
    const k = e.target.dataset.xf; if (!k) return; e.stopPropagation(); S.step = 0; S.pick = 0;
    if (k === 'id') { S.id = e.target.value; draw(); el.querySelector('select').focus({ preventScroll: true }); return; }
    S[k] = e.target.type === 'checkbox' ? +e.target.checked : +e.target.value; if (U[k]) document.getElementById('xc-' + k).textContent = U[k](S[k]);
    const o = document.getElementById('xc-o'), d = o.querySelector('details')?.open; o.innerHTML = out(); if (d) o.querySelector('details').open = true;
  };
  el.onclick = e => { const b = e.target.closest('[data-xc]'); if (!b) return; const [k, v] = b.dataset.xc.split(':'); if (k === 'pick') { S.pick = +v; S.step = 2; } else S.step = +v; const o = document.getElementById('xc-o'); o.innerHTML = out(); o.querySelector('button')?.focus({ preventScroll: true }); if (o.getBoundingClientRect().top < 70) o.scrollIntoView({ block: 'center' }); };
}
const page = () => `<section class="bx" style="padding-top:20px">${html()}</section>`, views = { exchange: page }; for (const n of SELL) views['worth-' + n.id] = page;
return { worth, split, match, est, source, html, mount, page, views };
})();
