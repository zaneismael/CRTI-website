/* cur.js: shows every price on the site in Canadian or US dollars. Prices are kept, and cards are charged, in Canadian dollars.
   US dollars are worked out from the Bank of Canada's daily rate. RATE is the spare, used when that cannot be reached.
   CUR.html() draws the switch. Put data-cad on anything that must stay in Canadian dollars. CUR.note(amount) says what the card is charged. */
window.CUR = (() => {
'use strict';
let RATE = .6932, DAY = '30 December 2026', cur = 'CAD'; try { if (localStorage.getItem('crti.cur') === 'USD') cur = 'USD'; } catch {}
const LEGAL = /^#(terms|privacy|compliance|desk|addesk|payroom)/, kept = new WeakMap(), MONEY = /(?<![A-Za-z$])\$(\d[\d,]*)(\.\d+)?(?:\s?CAD\b)?/g;
const usd = s => s.replace(MONEY, (m, a, d) => { let v = +(a.replace(/,/g, '') + (d || '')) * RATE; if (!d && v >= 200) v = Math.ceil(v / 5) * 5; /* no awkward US$952 */ return 'US$' + v.toLocaleString('en-US', d ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }); }).replace(/Canadian dollars/g, 'US dollars, converted from Canadian');
const skip = n => { const p = n.parentElement; return !p || !!p.closest('script,style,textarea,[data-cad]') || LEGAL.test(location.hash); };
function text(n) {
  const k = kept.get(n); if (k && n.data === k.out) { if (cur === 'USD' && !skip(n)) { const o = usd(k.src); if (o !== n.data) { k.out = o; n.data = o; } return; } kept.delete(n); n.data = k.src; return; }
  if (cur !== 'USD' || !/\$\d|Canadian dollars/.test(n.data) || skip(n)) return; const o = usd(n.data); if (o === n.data) return; kept.set(n, { src: n.data, out: o }); n.data = o;
}
const walk = r => { if (r.nodeType === 3) return text(r); if (r.nodeType !== 1) return; const w = document.createTreeWalker(r, 4), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(text); };
const mark = () => { document.documentElement.dataset.cur = cur; document.querySelectorAll('[data-cur-b]').forEach(b => b.setAttribute('aria-pressed', b.dataset.curB === cur)); document.querySelectorAll('[data-cur-t]').forEach(b => { b.textContent = cur; b.setAttribute('aria-label', `Prices are in ${cur === 'CAD' ? 'Canadian' : 'US'} dollars. Press to change`); b.title = cur === 'CAD' ? 'Show US dollars' : 'Show Canadian dollars'; }); document.querySelectorAll('.cur-day').forEach(x => { x.textContent = DAY; }); };
const set = c => { cur = c; try { localStorage.setItem('crti.cur', c); } catch {} mark(); walk(document.body); };
const html = () => `<span class="cur" role="group" aria-label="Currency" data-cad data-noi="1">${['CAD', 'USD'].map(c => `<button type="button" data-cur-b="${c}" aria-pressed="${c === cur}" aria-label="${c === 'CAD' ? 'Show prices in Canadian dollars' : 'Show prices in US dollars'}">${c}</button>`).join('')}</span>`;
/* the header has room for one small button: it shows the currency in use, and a press changes it */
const small = () => '<button type="button" class="cur-1" data-cur-t data-cad data-noi="1"></button>';
const note = n => `<p class="s cur-n" data-cad>US prices use the Bank of Canada rate for <span class="cur-day">${DAY}</span>, rounded up to the next five dollars. ${n ? `Your card is charged in Canadian dollars: <b>$${n.toLocaleString('en-CA')} CAD</b>.` : 'Cards are charged in Canadian dollars, so your bank’s rate decides the final amount.'}</p>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-cur-b]'); if (b) { e.preventDefault(); set(b.dataset.curB); } else if (e.target.closest('[data-cur-t]')) set(cur === 'CAD' ? 'USD' : 'CAD'); }, true);
document.head.append(Object.assign(document.createElement('style'), { textContent: '.cur{display:inline-flex;border:1px solid #6b6455;border-radius:99px;padding:3px;gap:2px;flex:none;background:#0c0f12}.cur button,.pro .cur button,header .cur button{min-height:38px;padding:4px 13px;border:0;border-radius:99px;background:none;color:#d9d3c5;font:600 14.5px/1 "IBM Plex Sans",system-ui,sans-serif;justify-content:center}.cur button[aria-pressed=true],.pro .cur button[aria-pressed=true]{background:#d0a865;color:#17120a}html:not([data-cur=USD]) .cur-n{display:none}.cur-1{display:none!important}@media(min-width:1180px){.pro header .cur-1,header .cur-1{display:inline-flex!important;min-height:36px;padding:4px 11px;border-radius:99px;border:1px solid #6b6455;font-size:14.5px;color:#f0eadc;flex:none}header .cur-1+#cartb{margin-inline-start:0}}#nav .cur,#foot .cur{justify-self:start;margin:10px 0}' }));
function start() {
  document.getElementById('cartb')?.insertAdjacentHTML('beforebegin', small());
  const nav = document.querySelector('#nav .w'), foot = document.getElementById('foot'), ensure = () => { for (const x of [nav, foot]) if (x && !x.querySelector('.cur')) x.insertAdjacentHTML(x === nav ? 'afterbegin' : 'beforeend', html()); }; ensure();
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') text(m.target); else m.addedNodes.forEach(walk); } ensure(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  addEventListener('hashchange', () => setTimeout(() => walk(document.body), 0)); mark(); walk(document.body);
  fetch('https://www.bankofcanada.ca/valet/observations/FXUSDCAD/json?recent=1').then(r => r.json()).then(j => { const o = j.observations[0], v = +o.FXUSDCAD.v; if (!(v > 1 && v < 2)) return; RATE = 1 / v; DAY = new Date(o.d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); mark(); walk(document.body); }).catch(() => {});
}
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
return { html, note, set, usd, get: () => cur };
})();
