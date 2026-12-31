/* The private intranet consultation: four questions, one fixed recommendation for each set of answers, and an approximate price.
   Prices come from the Shop list in store.js, so the two can never disagree. Answers stay on the page unless the visitor pays. */
window.INTRANETPLAN = (() => {
'use strict';
const FEE = 250, $$ = n => '$' + n.toLocaleString('en-CA');
const Q = [
  ['size', 'How many people will use it?', [['s', '1 to 15'], ['m', '16 to 50'], ['l', '51 to 250'], ['xl', 'More than 250']]],
  ['need', 'What do you need most?', [['docs', 'One private place for news, documents and requests'], ['one', 'An AI assistant for one job'], ['teams', 'AI assistants for several teams']]],
  ['place', 'Where may your information go?', [['web', 'Online is fine, with sign-in'], ['in', 'It must stay in our building'], ['off', 'No internet at all']]],
  ['budget', 'What could you spend to get started?', [['2000', 'Up to $2,000'], ['5000', 'Up to $5,000'], ['15000', 'Up to $15,000'], ['999999', 'More than $15,000']]]
];
/* the whole decision, in one place */
function decide(a) {
  const id = a.size === 'xl' ? 'f4' : a.need === 'docs' ? 'sw' : a.place !== 'web' ? 'box' : a.need === 'one' ? 'f1' : 'f2';
  return { id, over: STORE.P[id].p > +a.budget, small: id === 'f1' ? '' : 'f1' };
}
const WHY = {
  sw: 'You need one shared place more than you need AI. This gives each person only the pages you allow, and you can add an assistant later.',
  f1: 'One job, done well, is the cheapest way to find out whether private AI pays for itself.',
  f2: 'Each team gets its own assistant and sees only its own files.',
  box: 'Your information has to stay with you, so the AI must run on your own computer and not on someone else’s.',
  f4: 'At your size, prove it on one department before the whole company pays for it.'
};
const S = { i: 0, a: {} };
let el;
const link = () => { const u = (window.CRTI_PAY || {}).planning || ''; return /^https:\/\/buy\.stripe\.com\/\w/.test(u) ? u : ''; };
/* Travels with the Stripe payment as client_reference_id, so we know which plan the buyer chose. It holds no personal details. */
const ref = r => ['intranet', r.id, ...Q.map(q => S.a[q[0]])].join('-');
function result() {
  const r = decide(S.a), x = STORE.P[r.id], y = STORE.P[r.small], pay = link(), many = r.id === 'sw' && S.a.size !== 's';
  return `<p class="ip-n">Your plan</p><h2 tabindex="-1">${x.n}</h2><p>${WHY[r.id]}</p>
  <div class="ip-p"><div><b>About ${$$(x.p)}</b><span>to build, before tax</span></div>${x.m ? `<div><b>${$$(x.m)} a month</b><span>${x.opt ? 'optional care, stop any time' : 'care, updates and support'}</span></div>` : ''}<div><b>${x.t[0].toUpperCase() + x.t.slice(1)}</b><span>target time to build</span></div></div>
  <ul>${x.c.map(c => `<li>${c}</li>`).join('')}</ul>
  ${many ? '<p><b>Your team is larger than 15 people.</b> This price covers the first 15. We price the rest with you.</p>' : ''}${r.id === 'box' || S.a.place !== 'web' ? '<p><b>The computer is extra.</b> We list it at its own cost, or use one you own.</p>' : ''}
  ${r.over ? `<div class="ip-s"><b>That is more than you wanted to spend.</b><p>${y ? `Start with the ${y.n} at about ${$$(y.p)}. ${y.s} ${S.a.place === 'web' ? 'If it saves you time, build the rest.' : 'Use only files that are not private until you have your own computer for it.'}` : ''}</p></div>` : ''}
  <div class="row"><button type="button" data-ip="print">Print or save this plan</button><button type="button" data-ip="again">Change my answers</button></div><p class="s mut">This plan is yours to keep, free, even if you build it with someone else.</p>
  <div class="ip-g"><h3>${pay ? 'Want us to work it out with you?' : 'Want to go through it with us?'}</h3><p>${pay ? `A planning session is ${$$(FEE)}. <b>You get</b> a map of who opens what, a written plan and a final price. <b>We get</b> paid for our time, so our advice does not depend on selling you a build. If you go ahead, the fee comes off the price. If you cancel before the session, we refund it.` : 'We go through your answers and give you a final price in writing. The call is free.'}</p>
  <div class="row">${pay ? `<a class="btn go" href="${pay}?client_reference_id=${encodeURIComponent(ref(r))}" target="_blank" rel="noopener">Pay ${$$(FEE)} with Stripe</a><a class="btn" href="tel:+12892756369">Call first</a>` : '<a class="btn go" href="tel:+12892756369">Call +1 (289) 275-6369</a>'}</div>${pay ? '<p class="s mut">By paying, you agree to our <a href="#terms">Terms of Service</a>.</p>' : ''}</div>
  <p class="s mut">Want the same rights on your computers and phones too? <a href="#cybersecurity">See the combined system</a>.</p><p class="s mut">An estimate in Canadian dollars, from your four answers. The final price is the one we both agree in writing.</p>`;
}
function draw(focus) {
  const q = Q[S.i];
  el.innerHTML = `<style>@media print{.ip-print *{visibility:hidden}.ip-print .ip,.ip-print .ip *{visibility:visible;color:#111!important}.ip-print .ip{position:absolute;inset:0 0 auto;background:#fff!important;border:0}.ip-print .ip .row{display:none}}.ip{border:1px solid #5a4a2c;border-radius:10px;padding:clamp(20px,4vw,40px);background:linear-gradient(150deg,#1a1710,#0e1013 60%);display:grid;gap:18px}.ip h2{margin:0;outline:0}.ip-n{color:var(--sea);font-weight:600;margin:0}.ip-o{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px}.ip .ip-o button{min-height:72px;padding:14px 18px;text-align:start;justify-content:flex-start;font-size:18px;white-space:normal}.ip-p{display:flex;flex-wrap:wrap;gap:14px 40px;border-block:1px solid var(--line);padding:18px 0}.ip-p div{display:grid}.ip-p b{font-size:26px;font-weight:500}.ip-p span{color:var(--mut)}.ip-s{border-inline-start:4px solid var(--sea);padding-inline-start:16px}.ip-s p{margin:4px 0 0}.ip-g{display:grid;gap:12px}.ip-g h3,.ip-g p{margin:0}.ip ul{margin:0}</style><section class="ip" aria-label="Plan your intranet">${q ? `<p class="ip-n">Question ${S.i + 1} of ${Q.length}</p><h2 tabindex="-1">${q[1]}</h2><div class="ip-o">${q[2].map(([v, t]) => `<button type="button" data-ip="set:${v}" aria-pressed="${S.a[q[0]] === v}">${t}</button>`).join('')}</div>${S.i ? '<div><button type="button" data-ip="back">Back</button></div>' : '<p class="s mut" style="margin:0">Four quick questions, then your plan and an approximate price. No sign-up.</p>'}` : result()}</section>`;
  if (focus) { el.querySelector('h2').focus({ preventScroll: true }); const y = el.getBoundingClientRect().top; if (y < 70 || y > innerHeight * .6) scrollTo({ top: y + scrollY - 100 }); }
}
/* prints only the plan, not the whole page */
function sheet() { document.body.classList.add('ip-print'); addEventListener('afterprint', () => document.body.classList.remove('ip-print'), { once: true }); print(); }
function click(e) {
  const b = e.target.closest('[data-ip]'); if (!b) return; e.stopPropagation();
  const [k, v] = b.dataset.ip.split(':');
  if (k === 'set') { S.a[Q[S.i][0]] = v; S.i++; } if (k === 'back') S.i--; if (k === 'again') S.i = 0; if (k === 'print') return sheet();
  draw(1);
}
return { decide, Q, mount(x) { el = x; draw(); el.onclick = click; } };
})();
