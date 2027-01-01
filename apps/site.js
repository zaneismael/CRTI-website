/* Prices and orders live in one place, the Shop on crti.ca, so an installed app can never show an old price.
   The boxes themselves can be turned here, on the Hardware page and in Shop, with the same 3D as the website. */
(() => {
  if (!window.STORE) return;
  const B = { REMORA: [['nano', 'Nano', 'Two temperature probes, level, leak and a camera.'], ['standard', 'Standard', 'Nano, plus the microscope, salinity and pH.'], ['pro', 'Pro', 'Standard, plus a second camera and dosing.']], DRACO: [['scout', 'Scout', 'For dry habitats: basking, cool end, humidity and a heat cut-off.'], ['marsh', 'Marsh', 'For planted and wet habitats: air, water, level and leak.']] };
  const L = B[/DRACO/i.test(document.title) ? 'DRACO' : /REMORA/i.test(document.title) ? 'REMORA' : ''] , link = '<a class="go" href="../../index.html#shop" style="display:inline-flex;align-items:center;min-height:48px;padding:10px 22px;border-radius:8px;background:#12171c;color:#fff;text-decoration:none;font-weight:600;border:1px solid #6c747d">Open the Shop</a>';
  let at = 0;
  const box = h => L && window.PROD3D ? `<section class="slab stack bx3"><h2 style="margin:0">${h}</h2><div class="row" role="group" aria-label="Choose a box">${L.map((x, i) => `<button type="button" data-bx3="${i}" aria-pressed="${i === at}">${x[1]}</button>`).join('')}</div><div data-bx3-slot></div><p data-bx3-t role="status">${L[at][2]}</p><p class="s mut">Computer-made from our build measurements. No finished unit has been made yet.</p></section>` : '';
  const put = () => { const s = document.querySelector('[data-bx3-slot]'); if (s && !s.firstChild) PROD3D.put(L[at][0], s); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-bx3]'); if (!b) return; e.stopPropagation(); at = +b.dataset.bx3; document.querySelectorAll('[data-bx3]').forEach((x, i) => x.setAttribute('aria-pressed', i === at)); document.querySelector('[data-bx3-t]').textContent = L[at][2]; const s = document.querySelector('[data-bx3-slot]'); s.replaceChildren(); put(); }, true);
  STORE.mount = el => { el.innerHTML = `<section class="slab stack" style="max-width:640px"><h2 style="margin:0">The Shop is on crti.ca</h2><p>Every price, deposit and order is there, always up to date.</p><p>${link}</p></section>${box('Turn the box around')}`; put(); };
  const look = () => { const h = document.querySelector('#main .hc'); if (h && !document.querySelector('.bx3')) { h.insertAdjacentHTML('afterend', box('The box it comes in')); } put(); };
  if (L && document.getElementById('main')) { new MutationObserver(look).observe(document.getElementById('main'), { childList: true, subtree: true }); look(); }
  document.head.append(Object.assign(document.createElement('style'), { textContent: '.bx3{margin-top:22px}.bx3 [aria-pressed=true]{background:#e2b769!important;color:#1a1005!important;border-color:#e2b769!important}[data-bx3-slot]{border-radius:12px;overflow:hidden}' }));
})();
