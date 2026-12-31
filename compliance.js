/* Compliance in the open: what each product must pass, and what has been done so far.
   HONESTY RULE: change a status only when there is a certificate, a test report or a signed legal opinion to show. Never write "certified" before that.
   Standards are named so that a test laboratory can confirm the final list. This page is information, not legal advice. */
window.COMPLIANCE = (() => {
'use strict';
const RADIO = 'Radio and interference approval in Canada (ISED certification, RSS-247 and ICES-003), then the FCC in the United States', BATT = 'Battery transport tests, UN 38.3';
const P = [
  ['REMORA kits, for tanks', '#fishkeepers', ['Electrical safety for aquarium equipment, IEC 60335-2-55 and its Canadian version', RADIO, BATT, 'Probes checked against known samples'], 'Pre-order. Not tested or certified yet, and none ships before it passes.'],
  ['DRACO kits, for habitats', '#draco', ['Electrical safety near heat and water', RADIO, BATT, 'Heat and humidity checked against reference instruments'], 'Pre-order. Not tested or certified yet, and none ships before it passes.'],
  ['REMORA DiveBot and DEEPWARD', '#divers', ['Depth and time, EN 13319', 'Diving masks, EN 16805', 'Buoyancy devices, EN 1809, and breathing equipment, EN 250, where a part touches them', RADIO + '', BATT], 'Not for sale. Supervised pools only, beside certified equipment.'],
  ['Devices for work, from the lab to the farm', '#tools', ['Electrical safety for laboratory and measuring equipment, IEC 61010-1', 'Calibration that traces to a national standard', 'The rules of the trade it is used in, such as vehicles, boats or food', RADIO, BATT], 'Concepts. None has been built.'],
  ['Heart rate and breathing readings', '#navy', ['Health Canada medical device rules, if a reading is ever used to diagnose or treat', 'Consent from the person wearing it'], 'Shown as numbers only. We do not diagnose, and blood oxygen stays switched off.'],
  ['RavenWard, for vets and doctors', '#vets', ['Professional rules for remote advice in each place', 'Health privacy law, such as PHIPA in Ontario'], 'A demonstration. No clinician has been verified yet, and patient cases are never sold.'],
  ['HAMMURABI OS and RavenForge', '#tool-law', ['A lawyer’s duty to keep client files private', 'Human review of every answer that matters', 'Privacy law wherever the client works'], 'Made to order. It supports a professional, and never gives legal advice.'],
  ['Link Check and security work', '#tool-link', ['Written permission from the owner before any system is tested'], 'It reads an address only. We sell nothing that attacks a system.'],
  ['Defence and private security', '#navy', ['Export permit checks, and the Controlled Goods Program where it applies', 'Proof of the authority behind each buyer'], 'A concept with no weapon function. Nothing is exported.'],
  ['Breeding on request', '#breeding', ['Local bylaws on keeping each species, and zoning for a home business', 'CITES permits before any animal crosses a border', 'Ontario fish licensing, where the species is not exempt', 'Humane transport rules, and a carrier allowed to take live animals'], 'Being set up. No animals are in stock, and each request is agreed in writing first.'],
  ['Raven Vault', '#vault', ['Financial and payment rules before it touches real money'], 'A demonstration with invented money.']
];
const D = 'done', T = 'todo';
const U = [
  ['Your privacy', [[D, 'Records start private, and sharing is off until you turn it on.'], [D, 'Health details about people are never sold.'], [D, 'The privacy page says what each form keeps.'], [T, 'A lawyer’s review against PIPEDA and Quebec’s Law 25.'], [T, 'A named privacy officer, with an email address.']]],
  ['Paying us', [[D, 'Stripe takes the card. We never see the number.'], [D, 'A pre-order can be cancelled for a full refund until it ships.'], [D, 'Prices are in Canadian dollars, and say when tax and shipping are extra.'], [T, 'Sales tax set up for each place we ship to.']]],
  ['Email from us', [[D, 'We write about what you asked for, and nothing else.'], [T, 'An unsubscribe link and our mailing address in every message, as Canada’s anti-spam law asks, before any newsletter starts.']]],
  ['Advertising', [[D, 'Every ad is labelled, and none sits beside a safety alert.'], [D, 'Unpaid ads say they are unpaid, and that the brand did not approve them.'], [D, 'An ad cannot change what our AI recommends.']]],
  ['Our AI', [[D, 'Simulated readings and computer-made pictures say so.'], [D, 'Below 60% certainty, REMORA does not name an animal.'], [D, 'It tells you to see a vet, a doctor or your dive buddy when it should.'], [T, 'Published accuracy results, once a trained model has been tested.']]],
  ['Everyone can use it', [[D, 'Pages work with a keyboard, and movement stops if your device asks for that.'], [T, 'A full accessibility check against WCAG 2.1 AA.']]],
  ['Animals', [[D, 'Living animals are never sold as part of a kit.'], [D, 'Animals bred on request come with a written quote, and a full refund if we do not provide them.'], [T, 'A bylaw and permit check for each species, before it is bred.'], [T, 'Approval from an animal care committee before any study with animals.']]]
];
const css = `<style>
.cz-l{display:grid;margin-top:26px}.cz-l>article{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.500fr) minmax(0,1.100fr);gap:14px clamp(22px,3.500vw,52px);padding:24px 0;border-top:1px solid var(--line)}.cz-l h3,.cz-l p{margin:0}.cz-l h3{font-size:22px}.cz-l h3 a{color:inherit;text-underline-offset:5px;text-decoration-color:var(--gold)}.cz-l ul,.cz-u ul{margin:0;padding:0;list-style:none;max-width:none;display:grid;gap:8px}.cz-l li{margin:0;padding:0}.cz-l li::before{content:none!important}
.cz-u{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:42px clamp(28px,5vw,72px);margin-top:28px}.cz-u section{border-top:3px solid var(--gold);padding-top:14px;display:grid;gap:12px;align-content:start}.cz-u h3{margin:0;font-size:24px}.cz-u li{margin:0;padding:0;display:grid;grid-template-columns:5.200em minmax(0,1fr);gap:12px}.cz-u li::before{content:none!important}.cz-u b{font-weight:600;color:#7ed8a8}.cz-u .t b{color:#efc27a}
@media(max-width:820px){.cz-l>article,.cz-u{grid-template-columns:minmax(0,1fr)}}</style>`;
const page = () => `${css}<div class="w band stack"><h1>What each product must pass, and where it stands.</h1><p style="font-size:20px;max-width:62ch">No CRTI device has been certified yet. This page lists the rules for each one, so you can hold us to them.</p>
<div class="cz-l">${P.map(p => `<article><h3><a href="${p[1]}">${p[0]}</a></h3><ul>${p[2].map(x => `<li>${x}</li>`).join('')}</ul><p><b>Today:</b> ${p[3]}</p></article>`).join('')}</div>
<p class="s mut">A certified test laboratory and a lawyer confirm the final list for each product and each country before it is sold.</p></div>
<div class="w band stack"><h2>How we treat you</h2><div class="cz-u">${U.map(u => `<section><h3>${u[0]}</h3><ul>${u[1].map(x => `<li class="${x[0] === T ? 't' : ''}"><b>${x[0] === T ? 'To do' : 'In place'}</b><span>${x[1]}</span></li>`).join('')}</ul></section>`).join('')}</div></div>
<div class="w band stack"><h2>Report a safety or privacy problem</h2><p>Call <a href="tel:+12892756369">+1 (289) 275-6369</a> and say “safety” or “privacy”. If someone is in danger, call your local emergency number first.</p><div class="row"><a class="btn" href="#privacy">Privacy</a><a class="btn" href="#terms">Terms of Service</a></div></div>`;
return { page, P, U };
})();
