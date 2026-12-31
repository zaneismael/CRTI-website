/* The Citadel Exchange: people who own data, software or knowledge get a rough value, list it, and The Citadel's AI looks for buyers who train models.
   HONESTY RULE: a demonstration. Nothing is listed, matched or paid today, and every buyer shown is invented.
   FEE is a planned figure. Change it here only. The value is what it would cost a buyer to make the same thing again, never a promise of a sale. */
window.EXCHANGE = (() => {
'use strict';
const FEE = .15;
const KIND = {
  live: ['Live sensor records', 'hours of setting up, checking and cleaning', 60, 35],
  photo: ['Labelled photos or video', 'hours of taking, sorting and labelling', 80, 30],
  soft: ['Software or a cleaning tool', 'hours of building and testing', 120, 70],
  know: ['Written knowledge or a guide', 'hours of research and writing', 40, 40]
};
const RARE = [['Easy to find', .5], ['Some exists', 1], ['Hard to find', 1.6]], DOCS = [['No notes yet', .4], ['Partly explained', .7], ['Fully explained', 1]];
/* invented buyers, and what each looks for */
const BUY = [
  ['A sensor start-up', 'Training a model that spots faulty probes', { live: 3, soft: 2 }], ['A university laboratory', 'Studying animal behaviour from many homes', { live: 2, photo: 2, know: 2 }],
  ['An image AI team', 'Teaching a model to tell species apart', { photo: 3 }], ['An aquarium equipment maker', 'Testing alerts on real water records', { live: 2, soft: 1 }],
  ['A data tools company', 'Looking for ready-made cleaning software', { soft: 3 }], ['A publisher of care guides', 'Building an assistant that shows its sources', { know: 3, photo: 1 }]
];
const S = { k: 'live', h: 60, r: 35, rare: 1, docs: 1, own: 0, ok: 0, step: 0, pick: 0 };
let el;
const cash = x => '$' + Math.round(x).toLocaleString('en-CA'), round = x => x < 1000 ? Math.round(x / 10) * 10 : Math.round(x / 50) * 50;
/* the whole sum, in one place */
function worth(s) { const base = s.h * s.r * RARE[s.rare][1] * DOCS[s.docs][1]; return { low: round(base * .5), mid: round(base), high: round(base * 1.5) }; }
const split = x => { const fee = Math.round(x * FEE); return { fee, you: Math.round(x) - fee }; };
const match = k => BUY.filter(b => b[2][k]).sort((a, b) => b[2][k] - a[2][k]);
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
@media(max-width:820px){.xc{grid-template-columns:minmax(0,1fr)}}
</style>`;
function out() {
  const v = worth(S), ready = S.own && S.ok, B = match(S.k), b = B[S.pick] || B[0], x = split(v.mid);
  if (S.step === 1) return `<p>The Citadel’s AI found ${B.length} possible buyers</p>${B.map((y, i) => `<div class="xc-b"><b>${y[0]}</b><span>${y[1]}. ${y[2][S.k] === 3 ? 'Strong match' : y[2][S.k] === 2 ? 'Good match' : 'Possible match'}.</span><div class="row"><button type="button" data-xc="pick:${i}">See this offer</button></div></div>`).join('')}<p class="s">Invented buyers. They see a description, not your data and not your name.</p><div class="row"><button type="button" data-xc="step:0">Back to my estimate</button></div>`;
  if (S.step === 2) return `<p>${b[0]} offers</p><p class="v">${cash(v.mid)}</p><div class="xc-s" role="img" aria-label="You keep ${cash(x.you)}. CRTI keeps ${cash(x.fee)}."><i style="flex:${1 - FEE}"></i><i style="flex:${FEE}"></i></div><p><b>You keep ${cash(x.you)}.</b> CRTI keeps ${cash(x.fee)}, which is ${FEE * 100}%, for finding the buyer and handling the sale.</p><p>They get permission to use a copy, to train one named model. You still own the original and can sell to others.</p><div class="row"><button type="button" class="go" data-xc="step:3">Accept the offer</button><button type="button" data-xc="step:1">Look at others</button></div>`;
  if (S.step === 3) return `<p class="v">Sold. ${cash(x.you)} is yours.</p><p>In the finished system, both sides would sign, the buyer would pay, and only then would the copy be released. You would see which model it trained.</p><div class="row"><button type="button" class="go" data-xc="step:0">Start again</button></div><p class="s">A demonstration. No money moved.</p>`;
  return `<p>Rough value of a copy</p><p class="v">${cash(v.low)} to ${cash(v.high)}</p><p>You already own it. You could keep about ${Math.round((1 - FEE) * 100)}% each time a copy is sold, or keep it private and sell nothing.</p><div class="row"><button type="button" class="go" data-xc="step:1" ${ready ? '' : 'disabled'}>Let the AI find buyers</button></div>${ready ? '' : '<p class="s">First confirm that it is yours and that no one else’s details are in it.</p>'}<details><summary>How this is worked out</summary><p>${S.h} hours at ${cash(S.r)} an hour, times ${RARE[S.rare][1]} for how rare it is, times ${DOCS[S.docs][1]} for how well it is explained. We show half to one and a half times the result, because buyers differ. It is a starting point for asking a price, not what the market pays.</p></details>`;
}
const pick = (k, t, a) => `<label>${t}<select data-xf="${k}">${a.map((x, i) => `<option value="${i}" ${S[k] === i ? 'selected' : ''}>${x[0]}</option>`).join('')}</select></label>`;
function draw() {
  el.innerHTML = `<div class="xc"><div><label>What do you have?<select data-xf="k">${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${k === S.k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>
  <label>Your ${KIND[S.k][1]}<input type="number" data-xf="h" min="1" max="5000" value="${S.h}"></label><label>What an hour of that work costs ($)<input type="number" data-xf="r" min="1" max="500" value="${S.r}"></label>
  ${pick('rare', 'How rare is it?', RARE)}${pick('docs', 'Is it explained well enough for a stranger to use?', DOCS)}
  <label class="c"><input type="checkbox" data-xf="own" ${S.own ? 'checked' : ''}> <span>I made it, or I own the right to sell it</span></label><label class="c"><input type="checkbox" data-xf="ok" ${S.ok ? 'checked' : ''}> <span>It holds no one else’s personal or health details</span></label></div><div class="xc-o" id="xc-o" role="status">${out()}</div></div>`;
}
const html = () => `${css}<div class="w band stack" id="exchange"><h2>You own it. Now see what it could be worth.</h2><p style="font-size:19px">Data analysts, scientists and keepers can add software, records or knowledge to The Citadel. You get a rough value, the AI looks for people who would buy a copy to train a model, and you decide. When you get paid, we keep a small part.</p><div id="xcx"></div>
<h2>The AI that connects people also connects buyers</h2><ol class="steps">${[['It learns what you have', 'From the description you approve, never from your private records.'], ['It looks for a real need', 'Teams that train models say what is missing. The AI compares the two.'], ['It explains the match', 'You see who asks, what they want to train, and why it fits.'], ['You say yes or no', 'Nothing is offered or sold without your answer. No reply means no.']].map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol>
<h2>Fair rules for both sides</h2><dl><div><dt>You own it first</dt><dd>You keep ownership after a sale. The buyer gets permission to use a copy, on terms you both sign.</dd></div><div><dt>Our part</dt><dd>${FEE * 100}% of a completed sale is planned. If you sell nothing, you pay nothing.</dd></div><div><dt>Not the same as the shared pool</dt><dd>Here you sell your own work under your own price. In the <a href="#share">shared pool</a>, many people’s animal records are used together, and 30% of that income goes back to them.</dd></div><div><dt>Never for sale</dt><dd>Human health data, personal details, locations of wild animals, and anything from an organization’s private build.</dd></div></dl>
<p class="s mut">A planned service, shown as a demonstration. No buyer has joined, nothing is for sale here yet, and a sale is never promised. The terms need legal and tax review before the first one.</p><div class="row"><a class="btn go" href="#join">Join The Citadel</a><a class="btn" href="#for-data-analyst">For data analysts</a><a class="btn" href="#contribute">See your contributions</a></div></div>`;
function mount() {
  el = document.getElementById('xcx'); if (!el) return; S.step = 0; draw();
  el.oninput = e => {
    const k = e.target.dataset.xf; if (!k) return; e.stopPropagation(); S.step = 0;
    if (k === 'k') { S.k = e.target.value; [, , S.h, S.r] = KIND[S.k]; draw(); el.querySelector('select').focus({ preventScroll: true }); return; }
    S[k] = e.target.type === 'checkbox' ? +e.target.checked : e.target.type === 'number' ? Math.min(+e.target.max, Math.max(1, +e.target.value || 1)) : +e.target.value;
    document.getElementById('xc-o').innerHTML = out();
  };
  el.onclick = e => { const b = e.target.closest('[data-xc]'); if (!b) return; const [k, v] = b.dataset.xc.split(':'); if (k === 'pick') { S.pick = +v; S.step = 2; } else S.step = +v; const o = document.getElementById('xc-o'); o.innerHTML = out(); o.querySelector('button')?.focus({ preventScroll: true }); if (o.getBoundingClientRect().top < 70) o.scrollIntoView({ block: 'center' }); };
}
return { worth, split, match, KIND, html, mount, page: () => `<section class="bx" style="padding-top:20px">${html()}</section>` };
})();
