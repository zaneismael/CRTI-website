/* Ad drafts for every CRTI line, drawn in the browser so they can be screenshotted or exported.
   Nothing here has been built or certified, so every ad carries the same plain wording the product pages use. */
window.ADKIT = (() => {
'use strict';
const $ = i => document.getElementById(i);
/* [group, id, kicker, headline, line, call to action, footnote, art, theme] */
const A = [
  ['Diving', 'dv1', 'REMORA DiveBot™', 'Your dive, remembered.', 'Sensors clip onto the gear you already own. Raven hears every reading change and tells you, out loud, under water.', 'See the dive demo', 'Prototype. Supervised pool tests only.', 'db-hero', 'deep'],
  ['Diving', 'dv2', 'REMORA DiveBot™ Full Set', 'The goggles show what the sensors feel.', 'Depth, air, breathing and water temperature in the lens, and an AI that reacts as they change.', 'Apply to test it', 'Not approved or certified. Never open water.', 'box-full', 'deep'],
  ['Diving', 'dv3', 'REMORA DiveBot™', 'It is not a dive computer. It is a dive witness.', 'Every number from the whole dive, kept and explained afterwards, instead of one glance at your wrist.', 'See a dive review', 'Concept. It never replaces your dive computer or your buddy.', 'dive-equalize', 'deep'],
  ['Military', 'ml1', 'DiveBot™ DEEPWARD', 'Bring every diver home.', 'Every worn sensor on one network, and one screen where the supervisor sees all three divers at once.', 'Request a briefing', 'Diver support only. No weapon, targeting or explosive function.', 'dw-hero', 'mil'],
  ['Military', 'ml2', 'DiveBot™ DEEPWARD', 'The hardware is sensors. The value is the data.', 'It goes over the certified kit a unit already issues, and reads air, depth, body and water. Nothing is replaced.', 'Request a briefing', 'Concept. Not adopted or tested by any armed force.', 'mil-team', 'mil'],
  ['Military', 'ml3', 'DiveBot™ DEEPWARD', 'When the water shows nothing, the mask does.', 'Heading, search pattern and the partner’s bearing, where radio will not travel.', 'Request a briefing', 'Computer-made picture. Invented readings.', 'mil-search', 'mil'],
  ['Military', 'ml4', 'DiveBot™ DEEPWARD', 'A diver gets cold long before they say so.', 'Skin and water temperature, watched together, so the supervisor sees it early.', 'Request a briefing', 'Concept for armed forces, coast guards and licensed units.', 'mil-ice', 'mil'],
  ['Aquariums', 'aq1', 'REMORA™', 'Know before your fish do.', 'The kit clips onto the tank you own. Raven weighs the readings against each other and tells you what it thinks.', 'See the live tank', 'Prototype, open to testers. Not certified.', 'box-standard', 'aqua'],
  ['Aquariums', 'aq2', 'REMORA™ Colossus', 'Your plant already knows. Now it can say so.', 'The AI and a live digital twin sit on top of the control system you run. Nothing is torn out.', 'Book a demo', 'Early concept. It reads your plant; it never switches it.', 'colossus', 'aqua'],
  ['Reptiles', 'rp1', 'DRACO™', 'A lamp fades long before it fails.', 'Basking heat, cool end, humidity and UV, compared with each other, with a heat cut-off that works without the app.', 'See the live habitat', 'Prototype, open to testers. Not certified.', 'box-draco', 'herp'],
  ['Laboratory', 'lb1', 'CRTI Smart Petri Dish', 'Read the plate without walking to it.', 'The lid photographs it on a schedule, and Raven says when something unexpected appears.', 'See the lab line', 'Built to order. Not a medical or diagnostic device.', 'spora', 'lab'],
  ['Laboratory', 'lb2', 'CRTI Smart Microscope', 'An AI looks through it with you.', 'It records every frame with its time, counts what moves, and answers questions about the slide.', 'See the lab line', 'Built to order. Not certified yet.', 'scope', 'lab'],
  ['Business', 'bs1', 'RavenForge™', 'An AI employee that reads your own files.', 'Built for one company, owned by that company, with the model and the data handed over.', 'See the plans', 'Work starts after a signed agreement.', 'forge-raven', 'forge'],
  ['The Citadel', 'ct1', 'The Citadel™', 'One record in. An answer back.', 'Keepers, vets, divers, labs and researchers, matched by what they actually have in common.', 'Join The Citadel', 'The network is not running yet. Matches shown are examples.', 'realm', 'cit']
];
const TH = { deep: ['#04121a', '#9fe6f2', '#f3dba8'], mil: ['#04110f', '#c9ffd1', '#f3dba8'], aqua: ['#071a20', '#7fe9f4', '#f3dba8'], herp: ['#0b1f16', '#9fe0b4', '#f3dba8'], lab: ['#0a1418', '#8fd8e6', '#f3dba8'], forge: ['#1a0f08', '#ffb37a', '#f3dba8'], cit: ['#0b0d12', '#d9b477', '#f3dba8'] };
const F = [['sq', 'Square 1080', 1080, 1080], ['st', 'Story 1080 × 1920', 1080, 1920], ['ld', 'Landscape 1200 × 628', 1200, 628]];
const G = [...new Set(A.map(a => a[0]))];
const S = { g: G[0], f: 'sq' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const card = a => { const t = TH[a[8]], [, , w, h] = F.find(f => f[0] === S.f); return `<figure class="ad ad-${S.f}" style="--bg:${t[0]};--ac:${t[1]};--gd:${t[2]};aspect-ratio:${w}/${h}"><img src="img/${a[7]}.webp" alt=""><div><p class="ad-k">${esc(a[2])}</p><h3>${esc(a[3])}</h3><p class="ad-l">${esc(a[4])}</p><span class="ad-c">${esc(a[5])}</span><small>${esc(a[6])}</small><b class="ad-b">CRTI · crti.ca</b></div></figure>`; };
const body = () => `<div class="ad-t" role="group" aria-label="Product">${G.map(g => `<button type="button" data-ad="g:${g}" aria-pressed="${g === S.g}">${g}</button>`).join('')}</div><div class="ad-t" role="group" aria-label="Size">${F.map(f => `<button type="button" data-ad="f:${f[0]}" aria-pressed="${f[0] === S.f}">${f[1]}</button>`).join('')}</div><div class="ad-g ${S.f}">${A.filter(a => a[0] === S.g).map(card).join('')}</div>`;
const css = `<style>.ad-t{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}.pro .ad-t button{border-radius:99px;min-height:44px;padding:8px 16px;border:1px solid #47535a;font-weight:500}.pro .ad-t [aria-pressed=true]{background:#d0a865;border-color:#d0a865;color:#17120a}
.ad-g{display:grid;gap:20px;margin-top:20px;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr))}.ad-g.ld{grid-template-columns:repeat(auto-fill,minmax(min(100%,460px),1fr))}.ad-g.st{grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr))}
.ad{position:relative;margin:0;overflow:hidden;border-radius:14px;background:var(--bg);color:#f4f1e8;isolation:isolate;border:1px solid #3a372f;container-type:inline-size}
.ad>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;opacity:.85}
.ad::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(170deg,color-mix(in srgb,var(--bg) 35%,#0000) 28%,var(--bg) 78%)}
.ad>div{height:100%;display:grid;align-content:end;gap:3cqw;padding:7cqw}
.ad-k{color:var(--ac);font:600 3.4cqw/1.2 "IBM Plex Sans",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;margin:0}
.ad h3{font:600 8.4cqw/1.03 var(--disp);margin:0;color:#fff;text-wrap:balance}
.ad-l{margin:0;font-size:4cqw;line-height:1.35;color:#e4e0d4;max-width:30ch}
.ad-c{justify-self:start;background:var(--gd);color:#17120a;border-radius:99px;padding:2.4cqw 5cqw;font:600 3.8cqw/1 "IBM Plex Sans",system-ui,sans-serif}
.ad small{font-size:2.9cqw;color:#bdbbb2;line-height:1.3}
.ad-b{font:600 3cqw/1 "IBM Plex Sans",system-ui,sans-serif;color:var(--gd);letter-spacing:.08em}
.ad-st .ad h3{font-size:9.4cqw}.ad-ld h3{font-size:7cqw}.ad-ld>div{padding:5cqw;gap:2.2cqw}.ad-ld .ad-l{font-size:3.2cqw}.ad-ld .ad-c{font-size:3cqw;padding:2cqw 4cqw}.ad-ld .ad-k,.ad-ld .ad-b{font-size:2.4cqw}.ad-ld small{font-size:2.2cqw}</style>`;
const page = X => X.page('Ad Drafts', 'Ready-made ads for every CRTI line, in the three sizes most places ask for. Drafts, for you to screenshot or rebuild in your ad tool.', `${css}<div id="adk"></div>
<h2 style="margin-top:34px">Before You Run Any of These</h2><div class="bx-g" style="margin-top:0">${[['Every claim is still a concept', 'Nothing here has been built, tested or certified, and the ads say so in the small print. Leave that line in.'], ['The pictures are computer-made', 'They are renders and drawings, not photographs of a product. Say so where the platform asks.'], ['Targeting stays on your niches', 'Diving, fish keeping, reptiles, labs and research. Defence ads go to trade press and procurement, not to a public feed.'], ['Defence wording is restricted', 'The DEEPWARD ads say diver support only. Do not add anything that reads as a weapon capability, and check export rules before running them outside Canada.']].map(x => `<section><h3>${x[0]}</h3><p>${x[1]}</p></section>`).join('')}</div>
<p class="slab" style="margin-top:22px">To export one: open it on a big screen, take a screenshot of the card, and crop to its edges. For paid placements, rebuild the same wording at the exact pixel size the platform asks for.</p>`);
const draw = () => { const e = $('adk'); if (e) e.innerHTML = body(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-ad]'); if (!b) return; const [k, v] = b.dataset.ad.split(':'); if (k === 'g') S.g = v; else S.f = v; draw(); document.querySelector(`[data-ad="${b.dataset.ad}"]`)?.focus({ preventScroll: true }); });
return { page, after: draw };
})();
