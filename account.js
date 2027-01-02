/* account.js: who is signed in, at the top of every page. Sign in, or open your account and sign out. Uses AUTH (auth.js). */
window.ACCOUNT = (() => {
'use strict';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20.500c0-4 3.500-6.500 8-6.500s8 2.500 8 6.500"/></svg>';
const name = u => u.user_metadata?.full_name || u.user_metadata?.name || u.email || 'Member';
function draw() {
  const el = $('acct'), u = window.AUTH?.user; if (!el) return;
  document.querySelector('header').classList.toggle('in', !!u);
  el.innerHTML = u ? `<button type="button" id="acb" aria-expanded="false" aria-controls="acm" aria-label="Your account, ${esc(name(u))}"><i aria-hidden="true" data-noi="1">${esc([...name(u)][0].toUpperCase())}</i></button><div id="acm" hidden><p>Signed in as<b data-noi="1">${esc(name(u))}</b></p><a href="#join">My account</a><a href="#network">The Citadel network</a><a href="#licence">My licence</a><button type="button" data-auth="out">Sign out</button></div>` : `<a id="acin" href="#join" data-plainjoin="1" aria-label="Sign in">${ICON}<span>Sign in</span></a>`;
}
const shut = () => { const m = $('acm'); if (m && !m.hidden) { m.hidden = true; $('acb').setAttribute('aria-expanded', 'false'); return true; } };
document.addEventListener('click', e => { if (e.target.closest('#acb')) { const m = $('acm'); m.hidden = !m.hidden; $('acb').setAttribute('aria-expanded', String(!m.hidden)); } else if (!e.target.closest('#acm') || e.target.closest('#acm a')) shut(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && shut()) $('acb').focus(); });
addEventListener('crti-auth', draw);
/* Sign in goes straight to the sign-in box, which sits lower on the join page */
document.addEventListener('click', e => { if (!e.target.closest('[data-plainjoin]')) return; let n = 0; const go = () => { const b = document.querySelector('#main [data-auth]'); if (b) (b.closest('.auth')?.parentElement || b).scrollIntoView({ block: 'start' }); else if (n++ < 20) setTimeout(go, 100); }; setTimeout(go, 150); });
document.head.append(Object.assign(document.createElement('style'), { textContent: `#acct{position:relative;flex:none}#acin{display:flex;align-items:center;gap:7px;min-height:44px;color:#f0eadc;text-decoration:none;font-size:15.5px;font-weight:500;white-space:nowrap}.pro #acb,.myth #acb,#acb{width:44px;height:44px;min-height:0;padding:0;border-radius:50%;justify-content:center;border:2px solid #d0a865;background:#1b1e23;color:#f0eadc}#acb i{font:600 18px/1 "IBM Plex Sans",sans-serif;color:#f4dcae}#acm{position:absolute;z-index:40;inset-inline-end:0;top:54px;width:min(270px,82vw);background:#15171b;border:1px solid #33373d;border-radius:10px;box-shadow:0 24px 50px #000b;padding:8px;display:grid}#acm p{padding:10px 12px;color:#a5a49e;font-size:14px;border-bottom:1px solid #26292e;margin-bottom:6px}#acm p b{display:block;color:#f0eadc;font-size:16px;overflow-wrap:anywhere}#acm a,.pro #acm button,#acm button{display:flex;justify-content:flex-start;min-height:44px;align-items:center;padding:8px 12px;border:0;border-radius:6px;background:none;color:#f0eadc;text-decoration:none;font:500 16px "IBM Plex Sans",sans-serif;text-align:start}#acm a:hover,#acm button:hover{background:#26292e}header.in #joinb{display:none!important}@media(max-width:1100px){#acin span{display:none}#acin{width:44px;justify-content:center}}@media(min-width:1000px) and (max-width:1560px){#joinb span{display:none}}@media(min-width:1561px){body header .w{max-width:1500px!important}}@media(max-width:480px){#joinb span{display:none}}` }));
return { draw };
})();
