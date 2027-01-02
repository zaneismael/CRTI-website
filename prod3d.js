/* prod3d.js: opens any piece of hardware in 3D inside its Details. One view is alive at a time, so phones stay quick. PROD3D.has(id), PROD3D.put(id, slot) */
window.PROD3D = (() => {
'use strict';
/* the apps load this file from two folders down, so every path starts from where it lives */
const BASE = new URL('.', document.currentScript.src).href;
const K = (m, room) => ({ f: './box3d.js', o: { model: `models/kit-${m}.glb`, room }, room });
const M = { nano: K('nano', 'aqua'), standard: K('standard', 'aqua'), pro: K('pro', 'aqua'), scout: K('scout', 'marsh'), marsh: K('draco', 'marsh'), dive: K('dive', 'aqua'), full: { f: './box3d.js', o: { model: 'models/kit-dive.glb', room: 'aqua', goggles: 1 }, room: 'aqua' }, scope: { f: './scope3d.js', o: { on: 1, lens: 2 } }, spora: { f: './kit3d.js', o: { kind: 'dish', yaw: .5, pit: .5, zoom: 1.1, st: 'grow' } }, labkit: { f: './kit3d.js', o: { kind: 'dish', yaw: .5, pit: .5, zoom: 1.1, st: 'grow' } }, bcd: { f: './kit3d.js', o: { kind: 'bcd', yaw: .4 } } };
let cur = '', node = null, api = null;
const put = (id, slot) => {
  if (cur !== id) { api?.free?.(); api = null; cur = id; const m = M[id]; node = document.createElement('div'); node.className = 'p3 d3-s'; node.innerHTML = `${m.room ? `<img src="${BASE}img/room-${m.room}.webp" alt="">` : ''}<span class="p3-h">${id === 'full' ? 'Goggles and sensor case. Drag to turn them' : 'Drag to turn it'}</span><div class="p3-z"><button type="button" data-p3="1.25" aria-label="Closer">+</button><button type="button" data-p3=".8" aria-label="Further away">−</button></div>`; const n = node;
    import(new URL(m.f, BASE).href).then(x => x.mount(n, { ...m.o, base: BASE })).then(a => { if (cur === id && node === n) api = a; else a.free?.(); }).catch(e => { console.warn('3D', e); n.classList.add('p3-x'); }); }
  slot.replaceChildren(node);
};
document.addEventListener('click', e => { const b = e.target.closest('[data-p3]'); if (b) api?.zoom?.(+b.dataset.p3); });
document.head.append(Object.assign(document.createElement('style'), { textContent: '.p3{position:relative;overflow:hidden;width:100%;height:clamp(300px,46vw,600px);background:radial-gradient(80% 80% at 50% 35%,#1b4552,#0a1216);touch-action:pan-y;min-height:0!important}.p3>img{position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:cover;aspect-ratio:auto!important}.p3 canvas{position:absolute;z-index:1;inset:0;width:100%!important;height:100%!important;cursor:grab;display:block}.p3 canvas:active{cursor:grabbing}.p3-h{position:absolute;z-index:2;left:14px;bottom:12px;color:#eef4f4;background:#0a0d11aa;border-radius:99px;padding:5px 14px;font-size:15px;pointer-events:none}.p3-z{position:absolute;z-index:2;right:12px;bottom:12px;display:flex;gap:6px}.pro .p3-z button{width:44px;height:44px;min-height:0;padding:0;justify-content:center;border-radius:50%;background:#0a0d11cc;color:#eef4f4;font-size:22px}.p3-x::after{content:"This device cannot show 3D.";position:absolute;inset:auto 0 46%;text-align:center;color:#eef4f4}.sf-g .sf-c.p3on{grid-column:1/-1}' }));
return { has: id => !!M[id], put };
})();
