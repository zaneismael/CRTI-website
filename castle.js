/* How The Citadel holds together: a connection map in three layers. Choose a part to see its links, what it gives and what it gets back.
   Needs net.js. CASTLE(element, { href: id => link }) */
(function () {
  'use strict';
  const LAYERS = [['People and research', ['people', 'marine', 'herp']], ['Products', ['remora', 'forge', 'draco']], ['Services', ['ward', 'vault', 'brands']]];
  /* each project's own mark. REMORA, DRACO and RavenForge use their logo files; the rest are drawn to match */
  const FILE = { remora: 'img/remora.svg', draco: 'img/draco.svg', forge: 'img/ravenforge.svg' }, L0 = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  const DRAW = {
    people: `<circle cx="32" cy="22" r="9"/><circle cx="13" cy="28" r="6"/><circle cx="51" cy="28" r="6"/><path d="M15 54q0-18 17-18t17 18M4 50q0-13 10-13M60 50q0-13-10-13"/>`,
    marine: `<path d="M5 45q9-9 18 0t18 0t18 0M5 55q9-9 18 0t18 0t18 0M32 38C30 26 22 22 10 20c2-6 10-8 17-4 2 2 4 4 5 8 1-4 3-6 5-8 7-4 15-2 17 4-12 2-20 6-22 18z"/>`,
    herp: `<path d="M48 12c-8-6-20-2-20 8 0 12 18 10 18 22 0 9-11 14-22 11-9-2-14-9-14-9M48 12c5-1 9 2 9 6-4 3-9 3-12 0M57 18l4 2M22 24l-7-5M24 32l-9 2M46 36l8-3M45 46l8 4"/>`,
    ward: `<path d="M32 5l23 8v17c0 15-10 24-23 29C19 54 9 45 9 30V13zM32 19v26M19 32h26"/>`,
    vault: `<circle cx="32" cy="32" r="25"/><circle cx="32" cy="32" r="17"/><path d="M32 7v7M32 50v7M7 32h7M50 32h7M14 14l5 5M45 45l5 5M50 14l-5 5M19 45l-5 5"/><path d="M23 37c3-1 5-3 6-7 2-6 9-7 12-3l5 1-5 2c0 7-6 11-12 10l-7 3z" fill="currentColor"/>`,
    brands: `<path d="M9 28l5-17h36l5 17a7 7 0 0 1-14 0 7 7 0 0 1-9 0 7 7 0 0 1-9 0 7 7 0 0 1-14 0M13 36v19h38V36M26 55V42h12v13"/>` };
  const mark = id => FILE[id] ? `<img class="cx-g" src="${FILE[id]}" alt="">` : `<svg class="cx-g" viewBox="0 0 64 64" aria-hidden="true" ${L0}>${DRAW[id]}</svg>`;
  window.CASTLE = function (el, o = {}) {
    const by = id => NET.NODES.find(n => n.id === id), name = n => n.id === 'people' ? 'Members' : n.name;
    let on = o.on || 'remora', w = 0;
    const wires = () => {
      const box = el.querySelector('.cx-m'); if (!box) return; const R = box.getBoundingClientRect(), at = id => { const r = box.querySelector(`[data-nn=${id}]`).getBoundingClientRect(); return { x: r.left - R.left + r.width / 2, y: r.top - R.top + r.height / 2, h: r.height / 2, w: r.width / 2 } };
      const path = ([a, b]) => { let p = at(a), q = at(b); if (Math.abs(p.y - q.y) < 8) { const s = p.x < q.x ? 1 : -1, d = Math.abs(p.x - q.x) > p.w * 3 ? 26 : 0; return d ? `M${p.x} ${p.y - p.h}C${p.x} ${p.y - p.h - d} ${q.x} ${q.y - q.h - d} ${q.x} ${q.y - q.h}` : `M${p.x + s * p.w} ${p.y}L${q.x - s * q.w} ${q.y}` } if (p.y > q.y) [p, q] = [q, p]; const y0 = p.y + p.h, y1 = q.y - q.h, m = (y0 + y1) / 2; return `M${p.x} ${y0}C${p.x} ${m} ${q.x} ${m} ${q.x} ${y1}` };
      const L = [...NET.LINKS].sort((a, b) => a.includes(on) - b.includes(on)); box.querySelector(':scope>svg').innerHTML = L.map(l => `<path d="${path(l)}" class="${l.includes(on) ? 'on' : ''}"/>`).join('');
    };
    const draw = () => {
      const N = by(on), near = NET.LINKS.filter(l => l.includes(on)).map(l => by(l[0] === on ? l[1] : l[0])), link = o.href && on !== 'people' && o.href(on); w = el.clientWidth;
      el.innerHTML = `<div class="cx"><div class="cx-m"><svg aria-hidden="true"></svg>${LAYERS.map(l => `<div class="cx-l"><span>${l[0]}</span><div>${l[1].map(id => { const n = by(id), k = near.includes(n); return `<button type="button" data-nn="${id}" aria-pressed="${id === on}" class="${k ? 'k' : ''}">${mark(id)}<span>${name(n)}</span></button>`; }).join('')}</div></div>`).join('')}</div>
      <div class="cx-i" aria-live="polite"><div class="cx-t">${mark(on)}<h3>${name(N)}</h3></div><p>${N.who}</p><dl><dt>Gives</dt><dd>${N.gives}</dd><dt>Gets back</dt><dd>${N.gets}</dd><dt>Linked to</dt><dd>${near.map(name).join(', ')}</dd></dl>${link ? `<a class="btn" href="${link}">Open ${name(N)}</a>` : ''}</div></div>`;
      wires();
    };
    draw(); el.onclick = e => { const b = e.target.closest('[data-nn]'); if (!b) return; on = b.dataset.nn; draw(); el.querySelector(`[data-nn=${on}]`).focus({ preventScroll: true }); };
    if (window.ResizeObserver) { const R = new ResizeObserver(() => { if (!el.isConnected) return R.disconnect(); if (Math.abs(el.clientWidth - w) > 2) { w = el.clientWidth; wires(); } }); R.observe(el); }
    document.fonts?.ready.then(() => el.isConnected && wires());
  };
  const st = document.createElement('style'); st.textContent = `.cx{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);background:#0e1116;border:1px solid #2b323c;border-radius:6px;color:#e9edf1;overflow:hidden}@media(max-width:860px){.cx{grid-template-columns:minmax(0,1fr)}}.cx-m{position:relative;display:grid;gap:clamp(40px,5vw,64px);padding:clamp(28px,4vw,44px) clamp(14px,3vw,34px)}.cx-m>svg{position:absolute;inset:0;width:100%;height:100%}.cx-m>svg path{fill:none;stroke:#3a4350;stroke-width:1.2}.cx-m>svg path.on{stroke:#d5a95f;stroke-width:2.4}.cx-l{position:relative;display:grid;gap:10px}.cx-l>span{font-size:14px;color:#aeb8c3;justify-self:start;background:#0e1116;padding-inline-end:10px}.cx-l>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(10px,3vw,30px)}.cx-l button,.pro .cx-l button{width:100%;min-height:118px;display:grid;justify-items:center;align-content:center;gap:9px;text-align:center;padding:12px 6px;border-radius:4px;border:1px solid #434d5a;background:#171c23;color:#e9edf1;font:500 clamp(13px,1.6vw,16px)/1.25 "IBM Plex Sans",system-ui,sans-serif;box-shadow:none;overflow-wrap:anywhere}.cx-l button.k,.pro .cx-l button.k{border-color:#d5a95f}.cx-l button[aria-pressed=true],.pro .cx-l button[aria-pressed=true]{background:#e9edf1;border-color:#e9edf1;color:#0e1116}.cx-g{width:clamp(46px,6vw,64px);height:clamp(46px,6vw,64px);object-fit:contain;color:#e0b56c;display:block}.cx-l button[aria-pressed=true] svg.cx-g{color:#8a5a14}.cx-l button[aria-pressed=true] img.cx-g{background:#0e1116;border-radius:10px;padding:3px}.cx-t{display:flex;gap:14px;align-items:center}.cx-i{padding:clamp(22px,3vw,34px);background:#141920;border-inline-start:1px solid #2b323c;display:grid;gap:14px;align-content:start;justify-items:start}.cx-i h3{font:600 23px/1.2 "IBM Plex Sans",system-ui,sans-serif}.cx-i p,.cit2 .cx-i p{color:#cfd6dd;font-size:16px}.cx-i dl{display:grid;gap:3px;margin:0;border:0}.cx-i dt{font-weight:400;color:#aeb8c3;font-size:14px;margin-top:8px}.cx-i dd{margin:0}.cx-i .btn{border-color:#8b96a3;color:#fff}@media(max-width:860px){.cx-i{border-inline-start:0;border-top:1px solid #2b323c}}`; document.head.append(st);
})();
