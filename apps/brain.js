/* brain.js: the line from the REMORA and DRACO apps to the real AI on CRTI's server (supabase/functions/crti).
   It opens only when the server says the chat is switched on and the person is signed in at crti.ca. Otherwise the library on the device answers.
   No key is ever here. The server keeps how many messages were sent in a day, and never the words. */
window.BRAIN = (() => {
'use strict';
let up = false, left = null, own = [], tell = () => {}; const A = () => window.AUTH, base = () => A()?.config?.url || '', fn = () => base() + '/functions/v1/crti';
const NICHE = { aqua: ['fish', 'coral', 'marine', 'aqua', 'hatch', 'aquap', 'breed'], terra: ['rept', 'amph', 'terr', 'zoo', 'exotic', 'rstore', 'rescue'] };
async function start(kind, redraw) {
  tell = redraw || tell; if (!base() || typeof fetch !== 'function') return; const wait = { signal: AbortSignal.timeout?.(9000) };
  await Promise.all([fetch(fn(), wait).then(r => r.ok ? r.json() : null).then(j => { up = !!j?.chat; }).catch(() => {}),
    fetch(`${base()}/rest/v1/citadel_sources?select=*&limit=200&niches=ov.{${NICHE[kind].join(',')}}`, { headers: { apikey: A().config.key }, ...wait }).then(r => r.ok ? r.json() : []).then(j => { own = Array.isArray(j) ? j : []; }).catch(() => {})]);
  tell();
}
const talk = async ({ kind, messages, sources, readings, signal }) => { const r = await fetch(fn(), { method: 'POST', signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await A().token() }, body: JSON.stringify({ do: 'chat', kind, messages, sources, readings }) }), j = await r.json().catch(() => ({})); if (!r.ok || !j.text) throw Object.assign(Error(j.error || 'The AI did not answer.'), { shown: !!j.error }); left = j.left; return j.text; };
/* the base library of the site, for this kind of keeper, and the sources CRTI added. Posts by members are never in here */
const library = kind => { const N = NICHE[kind], pub = (window.SOURCES?.all || []).filter(s => s.niches.some(n => N.includes(n))).map(s => ({ t: s.kind === 'Paper' ? 'P' : s.kind === 'Manual' ? 'V' : 'G', title: s.title, by: [s.by, s.where, s.year].filter(Boolean).join(', '), url: s.url, x: s.say })); return [...pub, ...own.map(s => ({ t: 'K', title: s.title, by: [s.by, s.place, s.year].filter(Boolean).join(', '), url: /^https:/.test(s.url || '') ? s.url : '', x: s.say }))]; };
return { start, talk, library, get up() { return up; }, get on() { return up && !!A()?.user; }, get left() { return left; } };
})();
