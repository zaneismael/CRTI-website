/* Devices for The Citadel: choose your profession, see your account, order the device made for it, and see who could buy the data.
   ORDERING: a Pay button appears for a device once its Stripe link is in pay.js. Stripe asks for the card and the shipping address, so no address passes through this page.
   SAFETY RULE: dive gear stays with testers until it is proven. A person's life can depend on it. Do not add it to the sale list. */
window.DEVICES = (() => {
'use strict';
const C = window.CITCORE, low = s => s[0].toLowerCase() + s.slice(1), $$ = n => '$' + n.toLocaleString('en-CA');
const LIST = C.NICHES.map(n => ({ ...n, a: C.account(n.id), d: C.devices(n.id) })), S = { n: 'store', d: 'standard' };
let el;
const pic = id => window.STORE.P[id].i;
const css = `<style>
.dvx{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:clamp(24px,4vw,60px);margin-top:26px;align-items:start}
.dvx>div{display:grid;gap:18px;align-content:start}
.dq-c{border:1px solid #d8b06c;border-radius:16px;padding:clamp(20px,3vw,30px);background:linear-gradient(140deg,#2a2214,#14171b 62%);color:#f0eadc;display:grid;gap:6px}
.dq-c p,.dq-c h3{margin:0}.dq-c h3{font-size:clamp(26px,3vw,36px);color:#f0eadc}.dq-c small{color:#e6bf7d;font-size:16px;font-weight:600}
.dq-c dl{margin:14px 0 0;border:0}.dq-c dl div{border-color:#ffffff2b;grid-template-columns:minmax(0,8.5em) minmax(0,1fr)}
.dq-o{display:grid;gap:12px}.dq-o label{display:grid!important;grid-template-columns:auto 92px minmax(0,1fr) auto;gap:14px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:12px 16px;cursor:pointer}
.dq-o label:has(:checked){border-color:#d8b06c;box-shadow:inset 0 0 0 1px #d8b06c}.dq-o img{width:92px;aspect-ratio:1.4;object-fit:cover;border-radius:7px;display:block}.dq-o span{display:grid;gap:2px}.dq-o small{color:var(--mut);font-size:15px;font-weight:400}.dq-o strong{font-size:21px;white-space:nowrap}
.dq-b{border-top:3px solid var(--gold);padding-top:16px;display:grid;gap:12px}.dq-b p,.dq-b h3{margin:0}.dq-b .pr{font-size:38px;font-weight:500;line-height:1.1}
.dq-p{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:44px clamp(26px,4vw,56px);margin-top:30px}.dq-p section{display:grid;gap:18px;align-content:start}.dq-p .wide{grid-column:1/-1;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:clamp(24px,4vw,56px)}
.dq-3{border-radius:12px;overflow:hidden;display:grid}.dq-3>img{width:100%;display:block}.dq-3 .p3{min-height:clamp(300px,34vw,440px)}.dq-p .dq-k,.pro .dq-p .dq-k{display:grid;gap:6px;align-content:start;color:inherit;text-decoration:none}.dq-k u{color:var(--gold);text-underline-offset:4px}.dq-k:hover img{filter:brightness(1.12)}.dq-p img{width:100%;aspect-ratio:1.5;object-fit:cover;border-radius:12px;display:block;margin-bottom:8px}.dq-p h3,.dq-p p{margin:0}.dq-p h3{font-size:25px}.dq-p strong{font-size:26px;font-weight:600;color:var(--gold)}
.dq-p ul{list-style:none;margin:0;padding:0;max-width:none;display:grid;gap:0;align-content:start}.dq-p .wide ul{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:clamp(20px,3vw,40px)}.dq-p li{margin:0;padding:0;border-top:1px solid var(--line)}.dq-p li::before{content:none}.dq-p li a{display:grid;gap:2px;padding:13px 0;color:inherit;text-decoration:none}.dq-p li b{font-size:18px;line-height:1.25;color:var(--gold)}.dq-p li a:hover b{text-decoration:underline;text-underline-offset:4px}.dq-p li span{color:var(--mut);font-size:16px}
@media(max-width:760px){.dq-p,.dq-p .wide{grid-template-columns:minmax(0,1fr)}.dq-p .wide ul{grid-template-columns:minmax(0,1fr)}}
@media(max-width:900px){.dvx{grid-template-columns:minmax(0,1fr)}}
@media(max-width:520px){.dq-o label{grid-template-columns:auto minmax(0,1fr) auto;gap:12px}.dq-o img{display:none}}
</style>`;
function order(n, d) {
  if (!d.sale) return `<div class="dq-b"><h3>${d.name}</h3><p>${d.reads}.</p><p><b>Testers first.</b> A dive can depend on this device, so it is proven in supervised pools before anyone can buy it. Applying is free.</p><div class="row"><button type="button" class="btn go" data-test="${d.id}">Apply to test it</button><a class="btn" href="#divers">See it in 3D</a></div></div>`;
  return `<div class="dq-b"><h3>${d.name}</h3><p class="pr">${$$(d.price)}</p><p>In Canadian dollars, before tax and shipping. Target delivery: <b>${d.when}</b>.</p><ul>${window.STORE.P[d.id].c.map(c => `<li>${c}</li>`).join('')}</ul><div class="row"><button type="button" class="btn go" data-dv-add="${d.id}">Add to cart</button><a class="btn" href="#shop" data-shopitem="${d.id}">See it in the Shop</a></div><p class="s mut">At checkout you can pay a 20% deposit or the full price. See <a href="#compliance">what it must pass first</a>. The device is still in development. No finished unit has been made or certified yet, and the date can change. You can cancel for a full refund at any time before it ships.</p></div>`;
}
const choices = (n, cur) => n.d.length > 1 ? `<h3 style="margin:0">Choose your device</h3><div class="dq-o" role="radiogroup" aria-label="Device">${n.d.map(d => `<label><input type="radio" name="dvd" data-dv="d" value="${d.id}" ${d === cur ? 'checked' : ''}><img src="img/${pic(d.id)}.webp" alt=""><span><b>${d.name}</b><small>${d.reads}</small></span><strong>${d.sale ? $$(d.price) : 'Test'}</strong></label>`).join('')}</div>` : '';
/* the chosen device in 3D, the same view as in the Shop */
const view = cur => `<div class="dq-3" id="dq3"><img src="img/${pic(cur.id)}.webp" alt="${cur.name}"></div>`, turn = cur => { const s = document.getElementById('dq3'); if (s && window.PROD3D?.has(cur.id)) PROD3D.put(cur.id, s); };
/* hardware first here. The software that goes with it is RavenForge */
const FORGE = `<div class="dq-b"><h3>The software beside it: RavenForge</h3><p>A private assistant that learns from your own records and answers in plain words, on a system you control.</p><div class="row"><a class="btn" href="#forge">See RavenForge</a></div></div>`;
function right(n) {
  const tool = window.TOOLS.panel(n), forge = !n.d.length || C.tools(n.id).some(t => t.soft) ? '' : FORGE; if (n.d.length) { const cur = n.d.find(x => x.id === S.d) || n.d[0]; return view(cur) + choices(n, cur) + order(n, cur) + tool + forge; }
  if (tool) return tool + (C.tools(n.id).some(t => t.soft) || !n.sell ? '' : FORGE);
  if (n.kit) return `<div class="dq-b"><h3>A device made for you</h3><p>${n.kit}. There is no ready-made one to order yet. Tell us what you need to measure, and we will quote one built for it.</p><div class="row"><a class="btn go" href="#builds">Design a custom device</a></div></div>`;
  return `<div class="dq-b"><h3>Have one made</h3><p>${n.sell ? `Your account runs on what you know: ${low(n.add)}.` : `${n.add}.`}</p><div class="row"><a class="btn go" href="#join">Join free</a>${n.sell ? '<a class="btn" href="#exchange">See what it could be worth</a>' : ''}</div></div>`;
}
const fields = a => a.fields.map(f => f[0] === 'pH' ? 'pH' : low(f[0])).join(', ');
function draw() {
  const n = LIST.find(x => x.id === S.n), groups = [...new Set(LIST.map(x => x.group))];
  el.innerHTML = `<div class="dvx"><div><label>What do you do?<select data-dv="n">${groups.map(g => `<optgroup label="${g}">${LIST.filter(x => x.group === g).map(x => `<option value="${x.id}" ${x.id === S.n ? 'selected' : ''}>${x.a.title}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <section class="dq-c" aria-live="polite"><small>Your account</small><h3>${n.a.title}</h3><p>${n.name}</p><dl><div><dt>Every day</dt><dd>${n.a.log}: ${fields(n.a)}, and what you noticed</dd></div>${n.sell ? `<div><dt>Could train</dt><dd>${n.ai}</dd></div><div><dt>Who could buy</dt><dd>Another member, or companies like these: ${n.buyer.startsWith('AI') ? n.buyer : low(n.buyer)}</dd></div>` : '<div><dt>Your data</dt><dd>Private, and never sold</dd></div>'}</dl></section>${n.a.why ? `<p style="margin:0;font-size:19px">${n.a.why}</p>` : ''}<div class="row"><a class="btn" href="#citadelapp">Try this account in the app</a>${n.sell ? `<a class="btn" href="#worth-${n.id}">What your data could be worth</a>` : ''}</div></div><div>${right(n)}</div></div>`;
  const cur = n.d.find(x => x.id === S.d) || n.d[0]; if (cur) turn(cur);
}
/* each profession under the device that suits its work best */
const BYKIT = {
  standard: ['store', 'marine', 'lab', 'public', 'coral', 'hatch', 'aquap', 'waterq', 'venue'],
  scout: ['zoo', 'exotic', 'rstore', 'rescue', 'insect'],
  pro: ['aqua', 'breed'],
  marsh: ['amph', 'terr'],
  nano: ['service', 'school'],
  dive: ['dive']
};
const pros = () => `<div class="dq-p">${Object.entries(BYKIT).map(([k, ids]) => { const d = C.DEVICES[k]; return `<section class="${ids.length > 2 ? 'wide' : ''}"><a class="dq-k" href="#shop" data-shopitem="${k}"><img src="img/${pic(k)}.webp" alt="" loading="lazy"><h3>${d.name}</h3><p>${d.reads}.</p><strong>${d.sale ? $$(d.price) : 'Testers first'}</strong><u>Open it in the Shop and turn it around</u></a><ul>${ids.map(id => LIST.find(n => n.id === id)).map(n => `<li><a href="#devices-${n.id}"><b>${n.a.title}</b><span>${n.a.why}</span></a></li>`).join('')}</ul></section>`; }).join('')}</div>`;
/* for the home page */
const front = () => `${css}<section class="rb" id="workdevices"><div class="w"><h2>Hardware for the work you do.</h2><p style="font-size:19px;max-width:62ch">Choose your profession. Your device keeps the record, your account keeps it on your phone, and you can sell the data if you want to.</p>${pros()}<p class="s mut" style="margin-top:24px">Prices in Canadian dollars. These kits are still in development, and an order can be cancelled for a full refund until it ships.</p><div class="row" style="margin-top:16px"><a class="btn go" href="#devices">See all accounts and devices</a><a class="btn" href="#builds">Need something else? Design it with us</a></div></div></section>`;
const HOW = [['Choose your profession', 'A diver gets a diver account. A fish breeder gets a fish breeder account. It is free.'], ['Order your device', 'Pick the one made for your work, and have it shipped to you.'], ['Use it every day', 'It keeps your daily record on your phone. That is useful even if you never share it.'], ['Sell your data, if you want to', 'To another member, or to a company training AI in your field. You own it, and you say yes each time.']];
const html = head => { const h = head ? 'h1' : 'h2'; return `${css}<div class="w band stack" id="hardware"><${h}>${head ? 'Your profession. Your device. Your data.' : 'One account for what you do.'}</${h}><ol class="steps">${HOW.map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ol><div id="dvx"></div><h2>Professions with a device today</h2>${pros()}<h2>New devices, for live readings</h2><p style="font-size:19px">Wherever a sensor can take a reading, we are designing one. Live readings are the main way to contribute to The Citadel™.</p>${window.TOOLS.css}${window.TOOLS.cards(Object.entries(C.TOOLS).map(([id, t]) => ({ id, ...t })).filter(t => !t.soft))}<p>Is your work made of words, not readings? <a href="#contribute">Contribute with software</a>.</p><p class="s mut">The app is an early version and keeps everything on your phone. Selling opens when the first buyers join, and no sale is promised. A device sends nothing to The Citadel until you switch sharing on. A day of good readings then adds one point to your account.</p></div>`; };
const mount = v => { el = document.getElementById('dvx'); if (!el) return; const m = /^devices-(\w+)$/.exec(v || ''); if (m && LIST.some(n => n.id === m[1])) { S.n = m[1]; S.d = Object.keys(BYKIT).find(k => BYKIT[k].includes(S.n)) || ''; } draw(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-dv-add]'); if (b) { window.STORE.add(b.dataset.dvAdd); location.hash = 'cart'; } });
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.dv; if (!k || !el || !el.isConnected) return; S[k] = e.target.value; draw(); const f = el.querySelector(k === 'n' ? '[data-dv=n]' : '[data-dv=d]:checked'); if (f) f.focus({ preventScroll: true }); });
const page = () => html(1), views = { devices: page }; for (const n of LIST) views['devices-' + n.id] = page;
return { views, html, mount, front, BYKIT };
})();
