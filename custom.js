/* The custom build designer: the visitor puts one system together and sees it as a single order. Used on #builds and #cybersecurity.
   Software prices come from the Shop list in store.js. Hardware is always quoted, because no hardware price is set. */
window.CUSTOM = (() => {
'use strict';
const money = n => '$' + n.toLocaleString('en-CA');
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PARTS = [
  ['net', 'Private intranet', 'One network for all your people', '<rect x="14" y="8" width="36" height="48" rx="5"/><path d="M22 20h20M22 32h20M22 44h11"/>'],
  ['sw', 'Private software', 'Made for one organization: yours', '<rect x="8" y="12" width="48" height="40" rx="4"/><path d="M8 22h48M24 30l-7 7 7 7M40 30l7 7-7 7"/>'],
  ['ai', 'Private AI', 'It knows your files and follows your rights', '<path d="M32 8l21 12v24L32 56 11 44V20z"/><path d="M32 20v24M21 26l22 12M43 26L21 38"/>'],
  ['pc', 'Private computers', 'Designed around your desks and your work', '<rect x="7" y="12" width="50" height="33" rx="4"/><path d="M23 56h18M32 45v11"/>'],
  ['phone', 'Private smartphones', 'The everyday jobs you use an iPhone or Samsung for, under your own name', '<rect x="19" y="6" width="26" height="52" rx="6"/><path d="M29 50h6"/>']
];
const NET = ['Intranet only', 'Internet when we allow it'];
const HW = ['Fitted from certified hardware', 'Designed for us alone'];
const S = { name: '', on: { net: 1, sw: 1, ai: 1 }, net: 0, hw: 0, cit: 0 };
let el;
const css = `<style>
.cu{border:1px solid #8a6d3f;border-radius:12px;background:radial-gradient(120% 130% at 100% 0,#33270f 0,#15130f 45%,#0d0f12);padding:clamp(20px,3.6vw,46px);display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:clamp(24px,4vw,56px)}
.cu h2{font-size:clamp(32px,4.2vw,54px)!important;line-height:1.06;margin:0}
.cu>div{display:grid;gap:18px;align-content:start}
.cu-p{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
.cu .cu-p button{grid-column:span 2;display:grid;justify-items:start;gap:6px;text-align:start;padding:16px;white-space:normal;min-height:150px;align-content:start}
.cu .cu-p button:nth-child(n+4){grid-column:span 3}
.cu-p svg{width:44px;height:44px;fill:none;stroke:currentColor;stroke-width:2.5}
.cu-p span{color:var(--mut);font-weight:400;font-size:15px}
.cu .cu-p [aria-pressed=true]{background:#d0a865!important;border-color:#d0a865!important}
.cu .cu-p [aria-pressed=true],.cu .cu-p [aria-pressed=true] *{color:#17120a!important}
.cu-o{background:#f0eadc;color:#17120a;border-radius:8px;padding:clamp(20px,2.4vw,30px);display:grid;gap:14px;align-content:start}
.cu-o h3,.cu-o p,.cu-o b,.cu-o li{color:#17120a!important;margin:0}
.cu-o h3{font-size:27px;overflow-wrap:anywhere}
.cu-o ul{margin:0;padding:0;list-style:none}
.cu-o li{border-top:1px solid #17120a2e;padding:10px 0}
.cu-o .big{font-size:30px;line-height:1.15}
.pro .cu-o a:not(.btn){color:#6b4708!important}
@media(max-width:860px){.cu{grid-template-columns:minmax(0,1fr)}}
@media(max-width:560px){.cu-p{grid-template-columns:minmax(0,1fr)}.cu .cu-p button,.cu .cu-p button:nth-child(n+4){grid-column:auto;min-height:0}}
</style>`;
/* the software part of the order; hardware is quoted on top */
function price(on) { return on.ai ? STORE.P.box : on.net || on.sw ? STORE.P.sw : null; }
function order() {
  const l = PARTS.filter(p => S.on[p[0]]), hard = S.on.pc || S.on.phone, p = price(S.on), n = esc(S.name.trim());
  const rows = l.map(x => `<li><b>${x[1]}</b></li>`).join('') + `<li>Connection: ${NET[S.net].toLowerCase()}</li>` + (hard ? `<li>Hardware: ${HW[S.hw].toLowerCase()}</li>` : '') + `<li>The Citadel: ${S.cit ? 'opted in, strictly for research' : 'not connected'}</li>`;
  const body = l.length ? `<ul>${rows}</ul><p class="big">${p ? `Software from about ${money(p.p)}` : 'Quoted for you'}</p><p>${hard || S.on.ai ? 'Hardware is quoted at its own cost.' : 'It can run on a computer you already own.'} One sign-in and one set of rights cover it all.</p><p><b>You pay us to make it. We make it. You own it.</b> The name, the design and your custom software are yours, in writing, once it is paid for.</p>` : '<p>Choose at least one part to begin.</p>';
  return `<h3>${n ? `The ${n} system` : 'Your system'}</h3>${body}<div class="row"><a class="btn go" href="tel:+19059065509">Call to start: (905) 906-5509</a></div>${S.on.net ? '<p class="s"><a href="#intranet">Get the intranet plan and price in four questions</a></p>' : ''}<p class="s">An estimate before tax, not a quote. Private computers and smartphones are concepts for first partners. Standard parts and open-source software keep their own licences.</p>`;
}
const opt = (k, a) => `<div class="row">${a.map((x, i) => `<button type="button" data-cu="${k}:${i}" aria-pressed="${S[k] === i}">${x}</button>`).join('')}</div>`;
function left() {
  const parts = PARTS.map(p => `<button type="button" data-cu="on:${p[0]}" aria-pressed="${!!S.on[p[0]]}"><svg viewBox="0 0 64 64" aria-hidden="true">${p[3]}</svg><b>${p[1]}</b><span>${p[2]}</span></button>`).join('');
  return `<h2>You name it. We make it. You own it.</h2><p style="font-size:19px">Stop fitting your organization into products made for everyone. Combine the parts you need, and we make them as one system, for you alone.</p>
  <label>What is it called?<input id="cu-n" maxlength="28" autocomplete="off" placeholder="Call it what you want" value="${esc(S.name)}"></label>
  <div class="cu-p">${parts}</div><b>How should it connect?</b>${opt('net', NET)}${S.on.pc || S.on.phone ? `<b>What kind of hardware?</b>${opt('hw', HW)}` : ''}
  <b>Join The Citadel’s research?</b>${opt('cit', ['No, keep it separate', 'Yes, for research only'])}<p class="s mut">Off unless you opt in, and strictly for research. You choose each record, names are removed, and nothing is sold or used for advertising. You can stop at any time.</p>`;
}
function draw() { el.innerHTML = `${css}<section class="cu" aria-label="Design your custom build"><div>${left()}</div><div><div class="cu-o" role="status">${order()}</div></div></section>`; }
function click(e) {
  const b = e.target.closest('[data-cu]'); if (!b) return;
  const [k, v] = b.dataset.cu.split(':');
  if (k === 'on') S.on[v] = S.on[v] ? 0 : 1; else S[k] = +v;
  draw(); el.querySelector(`[data-cu="${b.dataset.cu}"]`)?.focus({ preventScroll: true });
}
return { price, mount(x) { el = x; if (!el) return; draw(); el.onclick = click; el.oninput = e => { if (e.target.id === 'cu-n') { S.name = e.target.value; el.querySelector('.cu-o').innerHTML = order(); } }; } };
})();
