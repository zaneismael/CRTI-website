/* Google, Apple, Microsoft, Facebook, LinkedIn, Discord, GitHub and email sign-in for crti.ca, through Supabase Auth.
   To switch it on, fill in url and key below. Use the project URL and the PUBLISHABLE key (sb_publishable_… or the older "anon" key).
   Those two are public by design. Never put a secret or service_role key here: this repository is public.
   Each button then appears by itself once that company is enabled in Supabase. Passwords for email accounts go straight to Supabase over HTTPS, and are never kept here. */
window.AUTH = (() => {
'use strict';
const A = { url: 'https://yaswpgtcjdrbdszscujp.supabase.co', key: 'sb_publishable_6MvQdjBzH_dBYMu1YlnhRA_eDhrvAg9',
  mailOn: false, // turn on after Supabase has your own mail server (Authentication, Emails, SMTP Settings). Without it, nobody outside the project receives the confirmation email. Keep "Confirm email" switched on there
  terms: '2026-12-31' // change this date when the terms change, and members are asked to agree again
};
const ALL = [['google', 'Google', '#3b78e7', 'G'], ['linkedin_oidc', 'LinkedIn', '#1f5f99', 'in'], ['apple', 'Apple', '#e9edf0;color:#111', 'A'], ['azure', 'Microsoft', '#2f7d55', 'M'], ['facebook', 'Facebook', '#2b5fc4', 'F'], ['discord', 'Discord', '#5b62d6', 'D'], ['github', 'GitHub', '#4a5058', 'GH']];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const K = 'crti.auth', V = 'crti.verifier', AG = 'crti.agreed', put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} }, get = k => { try { return localStorage.getItem(k) } catch { return null } };
const KNOWN = ['google']; // switched on in Supabase, so shown at once while the live list loads or if it cannot be reached
let ses = null, open = null, msg = '', tick = false, busy = false, redraw = () => {};
try { ses = JSON.parse(get(K)) } catch {}
const on = () => !!(A.url && A.key), user = () => on() && ses?.user || null, agreed = () => user()?.user_metadata?.crti_terms === A.terms;
const api = async (path, body, method = 'POST', token = '') => { const r = await fetch(A.url + '/auth/v1/' + path, { method, headers: { apikey: A.key, ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }); const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(Error(j.msg || j.error_description || 'sign-in'), { status: r.status }); return j; };
const save = s => { ses = s ? { access_token: s.access_token, refresh_token: s.refresh_token, until: Date.now() + (s.expires_in || 3600) * 1000, user: s.user } : null; put(K, ses && JSON.stringify(ses)); tell(); };
const tell = () => { if (typeof dispatchEvent === 'function' && typeof Event === 'function') dispatchEvent(new Event('crti-auth')); };
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function challenge() { const v = b64(crypto.getRandomValues(new Uint8Array(48))); put(V, v); return b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))); }
const home = () => location.origin + location.pathname;
async function token() { if (ses && ses.until - Date.now() < 60000) save(await api('token?grant_type=refresh_token', { refresh_token: ses.refresh_token })); return ses?.access_token; }
async function agree() { const u = await api('user', { data: { crti_terms: A.terms, crti_terms_at: new Date().toISOString(), crti_adult: true } }, 'PUT', await token()); ses.user = u; put(K, JSON.stringify(ses)); put(AG, null); tell(); }
async function go(p) { if (!on() || !tick) return; put(AG, A.terms); location.href = `${A.url}/auth/v1/authorize?provider=${p}&redirect_to=${encodeURIComponent(home())}&code_challenge=${await challenge()}&code_challenge_method=s256`; }
/* the visitor comes back from Google or another company with a one-time code */
async function start(draw) {
  redraw = draw || redraw; if (!on()) return;
  const q = new URLSearchParams(location.search), code = q.get('code'), bad = q.get('error_description') || q.get('error');
  if (code || bad) history.replaceState(null, '', home() + '#join');
  try {
    if (code) { const v = get(V); put(V, null); if (!v) throw Error('verifier'); save(await api('token?grant_type=pkce', { auth_code: code, code_verifier: v })); if (!agreed() && get(AG) === A.terms) await agree(); }
    else if (bad) msg = 'Sign-in was cancelled or refused. Nothing was saved. You can try again.';
    else if (ses) await token();
  } catch (e) { if (code) msg = 'Sign-in did not finish. Please try again in the same browser.'; else if (e.status >= 400 && e.status < 500) save(null); }
  try { const s = await api('settings', null, 'GET'); open = ALL.filter(x => s.external?.[x[0]]).map(x => x[0]); } catch { open = null; }
  redraw(!!(code || bad));
}
async function out() { try { await api('logout?scope=local', null, 'POST', await token()) } catch {} save(null); tick = false; msg = 'You are signed out.'; redraw(); }
const yes = (id, on) => `<label class="c"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}> <span>I am 18 or older, and I agree to the <a href="#terms">Terms</a> and the <a href="#privacy">Privacy notice</a></span></label>`;
const btn = ([p, n, c, k], ok) => `<button type="button" data-auth="${p}" ${ok ? '' : 'disabled'}><i style="background:${c}" aria-hidden="true">${k}</i><b>Continue with ${n}</b>${ok ? '' : '<span>Opens soon</span>'}</button>`;
let mail = '';
const mailForm = () => `<form id="au-mail" style="display:grid;gap:12px;border-top:1px solid var(--line);padding-top:16px"><b>Or use your email</b><label>Email<input name="email" type="email" autocomplete="email" maxlength="160" required value="${esc(mail)}"></label><label>Password<input name="pw" type="password" autocomplete="current-password" minlength="10" maxlength="72" required></label><p class="s mut" style="margin:0">At least 10 characters.</p><div class="row"><button type="submit" class="go" value="new">Create account</button><button type="submit" value="in">Sign in</button><button type="submit" value="link" formnovalidate>Email me a link instead</button></div></form>`;
async function byMail(f, how) {
  const email = f.email.value.trim(), password = f.pw.value, back = '?redirect_to=' + encodeURIComponent(home()); mail = email; if (!/^\S+@\S+\.\S+$/.test(email)) { msg = 'Enter your email address first.'; return redraw(); }
  try {
    if (how === 'in') { save(await api('token?grant_type=password', { email, password })); msg = ''; if (!agreed()) await agree(); return redraw(true); }
    put(AG, A.terms); const pk = { code_challenge: await challenge(), code_challenge_method: 's256' };
    if (how === 'link') await api('otp' + back, { email, create_user: true, ...pk }); else { const r = await api('signup' + back, { email, password, data: {}, ...pk }); if (r.access_token) { save(r); await agree(); msg = ''; return redraw(true); } }
    msg = 'Check your email, and open the link in this browser. If you already have an account, sign in instead.';
  } catch (e) { msg = how === 'in' && e.status === 400 ? 'That email and password do not match, or the email is not confirmed yet.' : e.status === 429 ? 'Too many tries. Wait a few minutes, then try again.' : e.status === 422 ? 'Choose a longer or less common password.' : 'That did not work. You can use Google above, or try again later.'; }
  redraw();
}
document.addEventListener('submit', async e => { if (e.target.id !== 'au-mail') return; e.preventDefault(); if (busy) return; if (!tick) { const t = document.getElementById('au-tip'); if (t) t.textContent = 'First tick the box above to agree to the terms.'; document.getElementById('au-ok')?.focus(); return; } busy = true; await byMail(e.target, e.submitter?.value || 'in'); busy = false; });
function buttons() {
  const u = user(), say = msg ? `<p class="s" role="status">${esc(msg)}</p>` : '';
  if (u && !agreed()) return `<h2>One last step</h2><p>Please read and accept our terms to use your account.</p>${yes('au-ok', tick)}<div class="row"><button type="button" class="go" data-auth="agree" ${tick ? '' : 'disabled'}>Agree and continue</button><button type="button" data-auth="out">Sign out</button></div>${say}`;
  if (u) return `<h2>Welcome, ${esc(u.user_metadata.full_name || u.user_metadata.name || 'member')}.</h2><p>You are signed in${u.email ? ` as ${esc(u.email)}` : ''}. Your account is free. Connecting with someone in The Citadel is paid, and you see the price first.</p><div class="row"><a class="btn go" href="#network">Open The Citadel</a><a class="btn" href="#contribute">Start contributing</a><a class="btn" href="#licence">Submit your licence</a><button type="button" data-auth="out">Sign out</button></div><p class="s mut">To delete your account, call <a href="tel:+12892756369">+1 (289) 275-6369</a>.</p>${say}`;
  const now = open || KNOWN, L = ALL.filter(x => now.includes(x[0])), live = on() && now.length;
  return `<h2>Sign up or sign in</h2>${live ? yes('au-ok', tick) : ''}<div class="auth">${(live ? L : ALL).map(x => btn(x, live)).join('')}${live && !A.mailOn ? btn(['mail', 'email', '#a67c43', '@'], 0) : ''}</div>${live && A.mailOn ? mailForm() : ''}<p class="s" id="au-tip" role="status"></p>${say}${live ? '<p class="s mut">From Google we receive your name, email and picture, and never your password.</p>' : '<p class="s mut">Online sign-up opens soon. To join today, call <a href="tel:+12892756369">+1 (289) 275-6369</a>.</p>'}`;
}
document.addEventListener('change', e => { if (e.target.id === 'au-ok') { tick = e.target.checked; const a = document.querySelector('[data-auth=agree]'), t = document.getElementById('au-tip'); if (a) a.disabled = !tick; if (t && tick) t.textContent = ''; } });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-auth]'); if (!b || busy || b.disabled) return; if (b.dataset.auth !== 'out' && !tick) { const t = document.getElementById('au-tip'); if (t) t.textContent = 'First tick the box above to agree to the terms. Then tap this again.'; document.getElementById('au-ok')?.focus(); return; } busy = true; const p = b.dataset.auth;
  try { if (p === 'out') await out(); else if (p === 'agree') { await agree(); msg = ''; redraw(); } else await go(p); }
  catch { msg = 'That did not work. Please try again.'; redraw(); }
  busy = false;
});
return { token, get on() { return on() }, get user() { return user() }, get agreed() { return agreed() }, start, buttons, config: A };
})();
