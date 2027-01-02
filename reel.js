/* reel.js — the homepage project slideshow. Citadel Raven first, every other project after it. */
const S = [
  { city: 1, k: 'The Citadel: the network for verified professionals', n: 'Citadel Raven', s: 'Every member makes the next answer better.', p: 'A keeper in Lisbon, a vet in Osaka and a diver in Halifax each add one record. Ravens match what they have in common, so ten members can learn from ten, and a thousand from a thousand. All ten projects below join the same network.', go: '#join', b: 'Join The Citadel', d: ['#network', 'See how a match happens'], app: 1 },
  { raven: 1, soon: 1, k: 'The research assistant', n: 'Raven', s: 'An AI that looks down the microscope with you.', p: 'Raven is planned for researchers. It will attach to our microscope and petri dish kits, read every image and measurement as it arrives, and answer questions about your own work. While it is being built, you can forge your own AI with RavenForge.', go: '#forge', b: 'See RavenForge', d: ['#spora', 'See what it will attach to'] },
  { i: 'box-standard.webp', k: 'Aquatics', n: 'REMORA', s: 'Your water, down to what you cannot see.', p: 'Sensor kits for home tanks, shops and breeders, with a live 3D twin of your own aquarium.', go: '#remora', b: 'See REMORA', d: ['#tank', 'Open the live tank'] },
  { i: 'colossus.webp', k: 'Early concept', n: 'REMORA Colossus', s: 'The showpiece aquarium, watched around the clock.', p: 'For hotels, offices, shops and public aquariums. We plan the tank with you, arrange the build and installation in your country, and the software watches pumps, water and animals afterwards.', go: '#colossus', b: 'See Colossus', d: ['#desktop', 'Try the software'] },
  { i: 'db-hero.webp', k: 'Diving', n: 'REMORA DiveBot', s: 'A voice in the water that knows your numbers.', p: 'Sensors that clip onto the gear you already own, goggles that show what matters, and a review of every dive afterwards.', go: '#divers', b: 'See DiveBot', d: ['#dives', 'Read a dive back'] },
  { i: 'dw-hero.webp', k: 'For authorised units', n: 'DiveBot DEEPWARD', s: 'Bring every diver home.', p: 'Every worn sensor on one network, one AI reading all of it, and one screen where the supervisor sees every diver at once.', go: '#navy', b: 'See DEEPWARD', d: ['#defence', 'Request a briefing'] },
  { i: 'slide-draco.webp', k: 'Reptiles and amphibians', n: 'DRACO', s: 'Heat, light and water, watched all night.', p: 'For dry habitats and for marshes, with a 3D twin of the enclosure and an AI that knows when a lamp has gone out.', go: '#draco', b: 'See DRACO', d: ['#marsh', 'Open DRACO Marsh in 3D'] },
  { i: 'slide-culture.webp', k: 'Research', n: 'The Culture Kit', s: 'A petri dish that watches itself grow.', p: 'The lid photographs the culture every hour, measures each colony and puts the readings on a screen beside it. Look closely: one of the colonies has a shape to it. For research use only.', go: '#spora', b: 'See the kit', d: ['apps/culture/index.html', 'Try the Culture app'] },
  { i: 'slide-stage.webp', k: 'Studios', n: 'RavenStage', s: 'Auditions, read fairly.', p: 'Our studio arm, where performers are matched to parts by the work and not by the contact list.', go: '#project-cast', b: 'See RavenStage' },
  { i: 'slide-vault.webp', k: 'In demonstration', n: 'Raven Vault', s: 'Money, explained before it moves.', p: 'A demonstration of what a bank app looks like when an assistant has to justify every number it shows you.', go: '#vault', b: 'See Raven Vault' }
];
const E = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let at = 0, timer = null, held = 0;
const slide = (s, i) => `<article class="rl-s${i ? '' : ' on'}" data-rl-s="${i}" ${i ? 'aria-hidden="true"' : ''}>
${s.city ? '<div class="rl-g" id="rl-city"></div>' : s.raven ? '<div class="rl-v" id="rl-raven"></div>' : `<img src="img/${s.i}" alt="" loading="${i < 2 ? 'eager' : 'lazy'}">`}
<div class="rl-t">${s.city ? '<p class="gb-s"><i aria-hidden="true"></i><b>Something is coming.</b><span>The Citadel opens soon</span></p>' : ''}<span class="rl-k">${E(s.k)}${s.soon ? '<em>Coming soon</em>' : ''}</span><h3>${E(s.n)}</h3><p class="rl-l">${E(s.s)}</p><p class="rl-p">${E(s.p)}</p>
<span class="rl-r"><a class="btn go" href="${s.go}">${E(s.b)}</a>${s.d ? `<a class="btn" href="${s.d[0]}">${E(s.d[1])}</a>` : ''}</span>${s.app ? '<span class="rl-app"><span><small>Citadel Raven, coming soon to the</small><b>App Store</b></span><span><small>Coming soon to</small><b>Google Play</b></span></span>' : ''}</div></article>`;

const html = () => `<section class="rl" id="reel" aria-roledescription="carousel" aria-label="CRTI projects">
<div class="w rl-h"><h2>What we are building</h2><p class="mut">Ten projects, one network. Open any of them.</p></div>
<div class="rl-f">${S.map(slide).join('')}
<button type="button" class="rl-n" data-rl="-1" aria-label="Previous project">&#8249;</button>
<button type="button" class="rl-n rl-x" data-rl="1" aria-label="Next project">&#8250;</button></div>
<div class="w rl-d" role="tablist" aria-label="Choose a project">${S.map((s, i) => `<button type="button" role="tab" data-rl-g="${i}" aria-selected="${!i}" aria-label="${E(s.n)}"><i></i><span>${E(s.n)}</span></button>`).join('')}</div>
<p class="w s mut rl-m">Pictures are computer-made. Every project is still in development.</p></section>`;

const show = (n, root) => {
  const ss = root.querySelectorAll('[data-rl-s]'), gs = root.querySelectorAll('[data-rl-g]');
  if (!ss.length) return; at = (n + ss.length) % ss.length;
  ss.forEach((el, i) => { el.classList.toggle('on', i === at); el.toggleAttribute('aria-hidden', i !== at); });
  gs.forEach((el, i) => { el.setAttribute('aria-selected', i === at); el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); });
};
const stop = () => { clearInterval(timer); timer = null; };
const play = root => { stop(); if (held || matchMedia('(prefers-reduced-motion: reduce)').matches) return; timer = setInterval(() => show(at + 1, root), 7000); };

const after = () => {
  const root = document.getElementById('reel'); if (!root) return; at = 0; held = 0;
  /* the animated citadel. It sleeps while another project is on show */
  const ge = document.getElementById('rl-city'); if (ge && window.CITNET) { const R = CITNET.mount(ge, { shift: w => w > 700 ? .2 : 0 }); R.mark.onclick = () => window.GATE?.open(); let near = false; const wake = () => R.idle(near && ge.closest('.rl-s').classList.contains('on')); const go = new IntersectionObserver(es => { if (!ge.isConnected) { go.disconnect(); return; } near = es[0].isIntersecting; wake(); }, { threshold: .2 }); go.observe(ge); new MutationObserver(wake).observe(ge.closest('.rl-s'), { attributes: true, attributeFilter: ['class'] }); }
  const ra = document.getElementById('rl-raven'); if (ra) { let api = null, asked = 0; const see = () => { const on = ra.closest('.rl-s').classList.contains('on'); if (on && !asked) { asked = 1; import(new URL('ravenai.js', document.baseURI).href).then(m => { api = m.mount(ra); }).catch(() => {}); } api?.sleep(!on); }; new MutationObserver(see).observe(ra.closest('.rl-s'), { attributes: true, attributeFilter: ['class'] }); }
  root.addEventListener('click', e => { const n = e.target.closest('[data-rl]'), g = e.target.closest('[data-rl-g]'); if (!n && !g) return; show(g ? +g.dataset.rlG : at + (+n.dataset.rl), root); held = 1; stop(); });
  root.addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; show(at + (e.key === 'ArrowLeft' ? -1 : 1), root); held = 1; stop(); });
  root.addEventListener('pointerenter', () => stop()); root.addEventListener('focusin', () => stop());
  root.addEventListener('pointerleave', () => play(root)); root.addEventListener('focusout', () => play(root));
  let x = null; const f = root.querySelector('.rl-f');
  f.addEventListener('pointerdown', e => { x = e.target.closest('.rl-g') ? null : e.clientX; });
  f.addEventListener('pointerup', e => { if (x === null) return; const d = e.clientX - x; if (Math.abs(d) > 46) { show(at + (d < 0 ? 1 : -1), root); held = 1; stop(); } });
  const io = new IntersectionObserver(es => es.forEach(en => en.isIntersecting ? play(root) : stop()), { threshold: 0.25 });
  io.observe(root); play(root);
};
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.rl{padding:clamp(26px,3vw,46px) 0 clamp(20px,2.4vw,34px)}
.rl-h h2{margin:0 0 4px;font-size:clamp(26px,3vw,38px)}.rl-h p{margin:0 0 18px}
.rl-f{position:relative;isolation:isolate;height:clamp(460px,54vw,780px);border-top:1px solid #2a2f36;border-bottom:1px solid #2a2f36;background:#07090b;overflow:hidden;touch-action:pan-y}
.rl-s{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .75s ease;display:grid;align-items:end}
.rl-s.on{opacity:1;visibility:visible}
.rl-s>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.03);transition:transform 9s linear;filter:saturate(1.06) brightness(1.1)}
.rl-s.on>img{transform:scale(1.1)}
.rl-s::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,7,9,.88) 0 18%,rgba(5,7,9,.45) 44%,rgba(5,7,9,0) 66%),linear-gradient(0deg,rgba(5,7,9,.7),rgba(5,7,9,0) 46%)}
#reel .rl-g{position:absolute;z-index:0;inset:0}.rl-s:has(.rl-g)::after{pointer-events:none;background:linear-gradient(90deg,#06090cf2 0 22%,#06090cb8 40%,#06090c00 60%),linear-gradient(0deg,#06090c80,#06090c00 26%)}.rl-s:has(.rl-g) .rl-t{pointer-events:none}.rl-s:has(.rl-g) .rl-t>*{pointer-events:auto;max-width:min(34rem,40vw)}.rl-s:has(.rl-g) .rl-p{color:#d5dade}#reel .cn-r{right:70px;bottom:18px}
#reel .rl-v{position:absolute;z-index:1;inset:0 0 0 auto;width:min(58%,760px)}.rl-v canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}.rl-s:has(.rl-v){background:radial-gradient(46% 70% at 74% 50%,#10384a 0,#0a1a24 52%,#05090d 100%)}.rl-s:has(.rl-v)::after{background:linear-gradient(0deg,rgba(5,7,9,.6),rgba(5,7,9,0) 30%)}.rl-k em{font-style:normal;margin-left:14px;border:1px solid #4fe3f2;color:#8ff2ff;border-radius:99px;padding:4px 12px;letter-spacing:.04em;text-transform:none}
.rl-app{display:flex;flex-wrap:wrap;gap:10px}.rl-app>span{display:grid;border:1px solid #4a525c;border-radius:10px;padding:6px 14px;background:#0008;color:#f1efe9;line-height:1.2}.rl-app small{font-size:12.5px;color:#b9bec5}.rl-app b{font-size:17px;font-weight:600}
.rl-t{position:relative;z-index:1;width:min(1180px,100% - 136px);margin:0 auto;padding:0 0 clamp(26px,3.4vw,46px);max-width:none;display:grid;gap:9px;justify-items:start}
.rl-t>*{max-width:34rem;margin:0}
.rl-k{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#d6af6a}
.rl-t h3{font-size:clamp(30px,4.6vw,56px);line-height:1.02;letter-spacing:-.01em}
.rl-l{font-size:clamp(17px,1.7vw,21px);color:#f1efe9}
.rl-p{color:#b9bec5;font-size:16px;line-height:1.45}
.rl-r{display:flex;flex-wrap:wrap;gap:10px;margin-top:6px}
.rl-n{position:absolute;z-index:2;top:50%;transform:translateY(-50%);left:10px;width:44px;height:44px;border-radius:50%;border:1px solid #4a525c;background:rgba(8,10,13,.6);color:#f0eadc;font-size:24px;line-height:1;cursor:pointer;backdrop-filter:blur(3px)}
.rl-n:hover{border-color:#d6af6a;background:rgba(8,10,13,.85)}.rl-x{left:auto;right:10px}
.rl-d{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;margin-top:14px;padding-bottom:2px}
.rl-d::-webkit-scrollbar{display:none}
.rl-d button{flex:none;display:inline-flex;align-items:center;gap:8px;border:1px solid #333a42;background:#0d1013;color:#aeb4bb;border-radius:999px;padding:7px 14px;font:inherit;font-size:14px;cursor:pointer;white-space:nowrap;transition:border-color .2s,color .2s}
.rl-d button i{width:6px;height:6px;border-radius:50%;background:#4b545d;transition:background .2s}
.rl-d button[aria-selected="true"]{color:#f4efe4;border-color:#a67c43}
.rl-d button[aria-selected="true"] i{background:#d6af6a}
.rl-m{margin-top:10px}
@media(max-width:700px){
.rl-f{height:clamp(440px,118vw,560px)}
.rl-t{width:calc(100% - 32px);padding-bottom:22px}
.rl-s::after{background:linear-gradient(0deg,rgba(5,7,9,.95) 0 46%,rgba(5,7,9,.25) 86%)}
.rl-p{display:none}#reel .rl-v{left:0;width:100%;height:58%;bottom:auto}#reel .rl-g{inset:0 0 auto;height:46%}.rl-s:has(.rl-g)::after{background:linear-gradient(0deg,#06090c 54%,#06090c00 66%)}#reel .cn-r{right:10px;bottom:auto;top:10px}.rl-s:has(.rl-g) .rl-t>*{max-width:none}.rl-f{height:clamp(600px,176vw,720px)}
.rl-n{display:none}
.rl-r .btn{flex:1 1 auto;text-align:center}
}
@media(prefers-reduced-motion:reduce){.rl-s,.rl-s>img{transition:none;animation:none}.rl-s.on>img{transform:scale(1.03)}}
` }));
window.REEL = { html, after };
