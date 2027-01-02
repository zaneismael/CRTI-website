/* licence.js: vets, doctors and other licensed people send a copy of their licence, and a person at CRTI checks it.
   Files go to a PRIVATE folder in Supabase that only the sender and the project owner can open. Nothing is ever kept in this public repository.
   It opens by itself once supabase/licences.sql has been run in the Supabase project. Until then the page says so and takes no file. */
window.LICENCE = (() => {
'use strict';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TEL = '<a href="tel:+12892756369">+1 (289) 275-6369</a>', MAX = 10485760;
const KIND = { vet: ['Veterinarian', 'College of Veterinarians of Ontario'], doctor: ['Doctor', 'College of Physicians and Surgeons of Ontario'], lawyer: ['Lawyer', 'Law Society of Ontario'], dive: ['Dive professional', 'PADI, SSI or NAUI'], other: ['Another licensed profession', 'The body that licensed you'] };
const WORD = { waiting: 'Waiting for a person to check it', checked: 'Checked', refused: 'We could not confirm it. Please call us' };
let ready = null, asked = 0, kind = 'vet', v = {}, file = null, bad = '', say = '', busy = 0, list = null, whose = '', sure = '';
/* what a file really is, read from its first bytes and not from its name */
const typeOf = b => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 ? 'application/pdf' : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 ? 'image/png' : '';
const EXT = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };
const check = (size, head) => !size ? 'That file is empty.' : size > MAX ? 'That file is larger than 10 MB.' : typeOf(head) ? '' : 'Use a PDF, JPG or PNG.';
const past = (d, now = new Date()) => !!d && d < now.toISOString().slice(0, 10);
const call = async (path, o = {}) => { const A = window.AUTH, t = AUTH.user ? await A.token() : ''; return fetch(A.config.url + path, { ...o, headers: { apikey: A.config.key, ...(t ? { Authorization: 'Bearer ' + t } : {}), ...o.headers } }); };
async function look() {
  if (!asked) { asked = 1; try { const r = await call('/rest/v1/licences?select=id&limit=1'); ready = r.status !== 404 && r.status < 500; } catch { ready = false; } draw(); }
  const id = window.AUTH?.user?.id || ''; if (ready && id && whose !== id) { whose = id; try { const r = await call('/rest/v1/licences?select=id,kind,regulator,status,path,created_at&order=created_at.desc'); list = r.ok ? await r.json() : []; } catch { list = []; } draw(); }
}
const sent = () => list?.length ? `<div class="lc-l"><h3>What you sent</h3>${list.map(x => `<div><span><b>${esc(KIND[x.kind]?.[0] || 'Licence')}, ${esc(x.regulator)}</b><br>${WORD[x.status] || WORD.waiting}</span><button type="button" data-lcx="${esc(x.id)}">${sure === x.id ? 'Tap again to delete' : 'Delete'}</button></div>`).join('')}</div>` : '';
const inp = (k, l, a = '') => `<label>${l}<input name="${k}" required maxlength="140" value="${esc(v[k])}" ${a}></label>`;
function body() {
  const A = window.AUTH, u = A?.user, open = ready && u && A.agreed;
  const gate = ready === null ? '<p>Checking whether sending is open…</p>' : !ready ? `<p class="lc-n"><b>Online sending opens soon.</b> We are setting up the private storage for these files. You can look through the form now. To send your licence today, call ${TEL}.</p>` : !open ? '<p class="lc-n"><b>Sign in first.</b> Your licence is stored under your own account, so nobody else can open it. <a class="btn go" href="#join">Sign in or join</a></p>' : '';
  return `${gate}${sent()}<form id="lc-f" class="stack"><div class="two"><label>I am a<select name="kind">${Object.entries(KIND).map(([k, x]) => `<option value="${k}" ${k === kind ? 'selected' : ''}>${x[0]}</option>`).join('')}</select></label>${inp('name', 'Name, as it appears on the licence', 'autocomplete="name"')}${inp('region', 'Country and region of the licence')}${inp('regulator', 'Who issued it', `placeholder="${KIND[kind][1]}"`)}${inp('number', 'Licence or registration number', 'autocomplete="off"')}<label>Expiry date, if it has one<input name="expires" type="date" value="${esc(v.expires)}"></label></div>
<label class="lc-d ${file ? 'on' : ''}"><b>${file ? esc(file.name) : 'Add your licence'}</b><span>${file ? `${(file.size / 1048576).toFixed(1)} MB. Tap to choose another` : 'A photo or a PDF, up to 10 MB'}</span><input type="file" name="doc" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"></label>${bad ? `<p class="lc-e" role="alert">${bad}</p>` : ''}
<p class="s mut">Cover anything the regulator does not need, such as your home address. Never add patient or client papers here.</p>
<label class="c"><input type="checkbox" name="ok" required ${v.ok ? 'checked' : ''}> This is my own current licence, and CRTI may check it with the body that issued it</label>
<div class="row"><button type="submit" class="go" ${open && !busy ? '' : 'disabled'}>${busy ? 'Sending…' : 'Submit My Licence'}</button></div><p role="status">${say}</p></form>`;
}
const css = `<style>#lic{scroll-margin-top:100px}.lc{display:grid;gap:18px}.lc-n{border-inline-start:4px solid #e2b769;padding:4px 0 4px 16px}.lc-n .btn{margin-inline-start:10px}.lc-d{display:grid!important;gap:4px;justify-items:center;text-align:center;border:2px dashed var(--line);border-radius:14px;padding:26px 16px;cursor:pointer;position:relative}.lc-d b{font-size:19px;overflow-wrap:anywhere}.lc-d.on{border:2px solid #e2b769}.lc-d:focus-within{outline:3px solid #e2b769;outline-offset:3px}.lc-d input{position:absolute;inset:0;width:100%!important;height:100%!important;opacity:0;cursor:pointer}.lc-e{color:#ff9d83}.lc-l>div{display:flex;justify-content:space-between;align-items:center;gap:16px;border-top:1px solid var(--line);padding:12px 0}</style>`;
const html = (k, h = 'Submit your licence') => { if (KIND[k] && k !== v.from) { kind = k; v.from = k; } setTimeout(look); return `${css}<section id="lic" class="lc"><div><h2>${h}</h2><p>Add a copy, and a person looks you up on the public register of whoever issued it. A document alone is never enough, and no AI decides.</p><p>It goes to CRTI’s private storage, under your own account. It is not sent by email, and only you and CRTI can open it.</p></div><div id="lc-b" class="stack">${body()}</div></section>`; };
const draw = () => { const e = $('lc-b'); if (e) e.innerHTML = body(); };
async function send() {
  busy = 1; bad = say = ''; draw(); let path = '';
  try {
    const u = AUTH.user, head = new Uint8Array(await file.slice(0, 8).arrayBuffer()), type = typeOf(head); path = `${u.id}/${crypto.randomUUID()}.${EXT[type]}`;
    const a = await call('/storage/v1/object/licences/' + path, { method: 'POST', headers: { 'Content-Type': type }, body: file }); if (!a.ok) { path = ''; throw Error('file'); }
    const row = { kind, name: v.name, region: v.region, regulator: v.regulator, number: v.number, expires: v.expires || null, path }, b = await call('/rest/v1/licences', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify(row) }); if (!b.ok) throw Error('row');
    list = [...await b.json(), ...(list || [])]; file = null; v = { from: v.from }; say = 'Received. A person will check it, and the result will show here.';
  } catch { if (path) call('/storage/v1/object/licences/' + path, { method: 'DELETE' }).catch(() => {}); say = `That did not go through, and nothing was kept. Please try again, or call ${TEL}.`; }
  busy = 0; draw();
}
async function drop(id) {
  const x = list.find(q => String(q.id) === id); if (!x) return; if (sure !== id) { sure = id; return draw(); } sure = '';
  try { const a = await call('/storage/v1/object/licences/' + x.path, { method: 'DELETE' }); if (!a.ok && a.status !== 404 && a.status !== 400) throw 0; const b = await call('/rest/v1/licences?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }); if (!b.ok) throw 0; list = list.filter(q => q !== x); say = 'Deleted.'; } catch { say = 'Could not delete it. Please try again.'; } draw();
}
const keep = t => { const f = t.closest?.('#lc-f'); if (!f || !t.name || t.name === 'doc') return; if (t.name === 'kind') { kind = t.value; draw(); $('lc-f').elements.kind.focus(); } else v[t.name] = t.type === 'checkbox' ? t.checked : t.value; };
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('input', e => { if (e.target.name !== 'kind') keep(e.target); });
  document.addEventListener('change', async e => { const t = e.target; if (!t.closest?.('#lc-f')) return; if (t.name === 'doc') { const f = t.files[0]; if (!f) return; bad = check(f.size, new Uint8Array(await f.slice(0, 8).arrayBuffer())); file = bad ? null : f; say = ''; draw(); $('lc-f').elements.doc.focus({ preventScroll: true }); } else keep(t); });
  document.addEventListener('submit', e => { if (e.target.id !== 'lc-f') return; e.preventDefault(); e.stopImmediatePropagation(); if (busy) return; if (!file) { bad = 'Add your licence first.'; return draw(); } if (past(v.expires)) { bad = 'That licence has expired. Please add your current one.'; return draw(); } for (const k of ['name', 'region', 'regulator', 'number']) v[k] = (v[k] || '').trim(); send(); }, true);
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-lcx]'); if (b) drop(b.dataset.lcx); });
}
const page = X => X.page('Submit Your Licence', 'For vets, doctors, lawyers, dive professionals and anyone else whose work needs one.', html(''));
return { html, page, typeOf, check, past };
})();
