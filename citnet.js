/* citnet.js: the great citadel on green land, with its network. Ravens carry messages in (gold) and out (blue) between the watchtowers and the keep.
   CITNET.mount(el, { shift }) gives the same controls as the raven globe (ravens.js), so a page can use either:
   idle(on) ravens fly by themselves, add(id, out, wait) sends one raven, set(places, focus) puts names on the towers, clear(), and mark, the button over the great raven. */
window.CITNET = (() => {
'use strict';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SEAT = { you: 2, m0: 3, m1: 6, m2: 7 }; // which tower each person in the Join story stands on
function mount(el, opt = {}) {
  el.classList.add('cn'); if (opt.base) el.style.backgroundImage = `url(${opt.base}img/citadel-green.webp)`; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'A great citadel on green land, with a town inside its walls. Ravens stand on a tower crowned like a chess rook, and carry messages between it and the watchtowers around it.');
  const mark = document.createElement('button'), tags = document.createElement('div'), turn = document.createElement('div'); mark.type = 'button'; mark.className = 'cn-m'; mark.setAttribute('aria-label', 'Citadel Raven: open The Citadel'); tags.className = 'cn-t'; turn.className = 'cn-r'; turn.innerHTML = '<button type="button" aria-label="Turn the citadel left">←</button><button type="button" aria-label="Turn the citadel right">→</button>'; el.append(tags, mark, turn);
  let A = null, off = null, on = false, places = [], focus = null, queue = [], dead = 0;
  const seat = id => SEAT[id] ?? 0, L = {};
  const show = () => { const want = places.filter(p => p.label && p.id in SEAT); for (const k in L) if (!want.some(p => p.id === k)) { L[k].remove(); delete L[k]; } for (const p of want) { const e = L[p.id] || tags.appendChild(L[p.id] = document.createElement('span')); e.innerHTML = `<b>${esc(p.name)}</b>${p.sub ? esc(p.sub) : ''}`; e.className = p.id === focus ? 'on' : ''; } A?.signs(!want.length); };
  const frame = () => { const m = A.at(-1); mark.style.transform = `translate(${m[0].toFixed(1)}px,${m[1].toFixed(1)}px) translate(-50%,-50%)`; const W = el.clientWidth; for (const k in L) { const q = A.at(seat(k)), e = L[k], h = e.offsetWidth / 2 + 8; e.style.transform = `translate(${Math.max(h, Math.min(W - h, q[0])).toFixed(1)}px,${Math.max(30, q[1]).toFixed(1)}px) translate(-50%,-50%)`; } };
  import(new URL((opt.base || './') + 'citadel-scene.js', document.baseURI).href).then(m => { if (dead || !el.isConnected) return; off = m.mount(el, { view: 'net', base: opt.base, shift: opt.shift, ready: a => { A = a; a.birds(on); a.frame(frame); show(); queue.splice(0).forEach(q => a.send(...q)); } }); }).catch(e => { console.warn('Citadel view', e); el.classList.add('noscene'); });
  turn.addEventListener('click', e => { const b = e.target.closest('button'); if (b) A?.turn(b === turn.firstChild ? .35 : -.35); });
  /* the page can be redrawn at any time: give the graphics memory back when this view has gone */
  const gone = setInterval(() => { if (!el.isConnected) { dead = 1; clearInterval(gone); off?.(); } }, 2000);
  return { mark, idle(v) { on = v; A?.birds(v); }, add(id, out, wait = 0) { const q = [seat(id), !!out, wait]; A ? A.send(...q) : queue.push(q); }, set(P, f) { places = P; focus = f; show(); }, clear() { queue = []; A?.stop(); } };
}
document.head.append(Object.assign(document.createElement('style'), { textContent: `.cn{overflow:hidden;position:relative;background:#070d12 url(img/citadel-green.webp) center/cover}.cn canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}.cn-t{position:absolute;inset:0;pointer-events:none;z-index:2}.cn-t span{position:absolute;left:0;top:0;background:#0a0f14e6;color:#cfd6dc;border:1px solid #b98a45;border-radius:10px;padding:7px 13px;font-size:15px;line-height:1.3;text-align:center;max-width:200px;width:max-content}.cn-t b{display:block;color:#f3ead8;font-size:16px}.cn-t .on{border-color:#5fdcec;box-shadow:0 0 22px #5fdcec66}
.pro .cn-m,.cn-m{position:absolute;left:0;top:0;z-index:3;width:92px;height:92px;min-height:0;padding:0;border:0;border-radius:50%;background:none;cursor:pointer}.cn-m:hover{background:radial-gradient(circle,#e2b76933,#0000 70%)}.cn-m.hit{animation:cn-hit 1.1s ease-out}@keyframes cn-hit{30%{box-shadow:0 0 0 22px #e2b76922,0 0 90px #f4dcae}}
.cn-r{position:absolute;right:16px;bottom:18px;z-index:3;display:flex;gap:8px}.pro .cn-r button{width:46px;height:46px;min-height:0;padding:0;justify-content:center;border-radius:50%;background:#0a0f14cc;color:#f3ead8;border:1px solid #6b5a3a;font-size:20px}.gb .cn-r{right:auto;left:68%}@media(max-width:860px){.gb .cn-r{left:auto;right:16px}.cn-t span{font-size:13px;padding:4px 9px;max-width:150px}.cn-t b{font-size:14px}}` }));
return { mount };
})();
