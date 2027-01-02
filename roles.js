/* Contribute to The Citadel as an individual, a vet, a doctor, a student, a professional or a business.
   PRIVACY RULE: patient cases are only ever matched, with consent. They are never sold and never train a model for sale. Keep "never" true to the Privacy page.
   Shown on the home page (cards), #citadel and #contribute, and at #contribute-<id>. */
window.CONTRIBAS = (() => {
'use strict';
const L = [
  { id: 'individual', n: 'An individual', card: 'Fish, reptiles, birds, horses, cats or dogs? A hobby or a skill counts too.', h: 'What you notice every day is worth keeping.',
    give: ['Daily checks on your animals, garden, home or gear', 'Live readings from a CRTI device, if you have one', 'What went wrong, and what fixed it'],
    get: ['A daily record on your phone', 'People who keep the same animal, or share the same problem', 'A better question to bring to your vet'],
    sell: 'Your own records and guides, with your name and address removed.', never: 'Anyone else’s details, or the exact place of a wild animal.', acc: ['fish', 'rept', 'breed', 'dive', 'bird', 'horse', 'pet'], join: 'individual' },
  { id: 'vet', n: 'A vet', card: 'The case that puzzled you can help a colleague, and the next animal.', h: 'The case you solved is the one a colleague is stuck on.',
    give: ['Animal cases in your field, with names removed and the owner’s permission', 'The signs, the findings and what happened next', 'Teaching notes you wrote yourself'],
    get: ['Colleagues abroad who have seen the same case', 'Each conversation in your own language', 'The animal’s tank or habitat history beside the case'],
    sell: 'Your teaching notes, and cases the owner agreed to. They could train assistants that support vets.', never: 'An owner’s name, or a record the clinic has not allowed you to share.', acc: ['vet'], more: ['See RavenWard for vets', '#vets'], join: 'vet' },
  { id: 'doctor', n: 'A doctor', card: 'Teach the next medical AI, and find a colleague who has seen this before.', h: 'Your judgement can be taught. Your patients stay private.',
    give: ['Teaching notes and questions you wrote yourself', 'How you reach a decision, using invented patients', 'Later, cases your patients agreed to share for matching only'],
    get: ['Doctors who have seen something close', 'Contact between verified doctors', 'A closed network, apart from anything found on the web'],
    sell: 'Only your own teaching notes. They could train study tools for clinicians.', never: 'Patient details on this site today. A real patient case is never sold, and never trains a model for sale.', acc: ['med', 'pharm'], more: ['See RavenWard for doctors', '#doctors'], join: 'doctor' },
  { id: 'student', n: 'A student', card: 'Real observations for your thesis, with your name on what you add.', h: 'Your first dataset does not have to come from a textbook.',
    give: ['Careful observations and field notes', 'Checks on other people’s records', 'A study, with your supervisor'],
    get: ['Questions still waiting for an answer', 'Volunteers with real tanks and habitats', 'Credit by name for what you add'],
    sell: 'Original notes and explained solutions that are yours to sell.', never: 'Course material, exam papers or work your university owns.', acc: ['marine', 'med', 'data', 'math', 'chem'], more: ['Research programs', '#marine'], join: 'student' },
  { id: 'professional', n: 'Another professional', card: 'Lawyer, engineer, analyst, farmer, mechanic. Your field has its own niche.', h: 'You spent years learning it. An AI needs it explained.',
    give: ['Worked examples, with your reasoning', 'Software, templates or guides you made', 'Live readings from your work, where a device can take them'],
    get: ['An account made for your profession', 'Others in your field', 'An approximate value for what you add'],
    sell: 'What you made and own, to another member or to a company training AI in your field.', never: 'Client files, or anything that belongs to your employer.', acc: ['code', 'invest', 'law', 'eng', 'cyber', 'data', 'crop', 'mine'], more: ['See every gate', '#portals'], join: 'other' },
  { id: 'business', n: 'A business', card: 'Clinics, stores, breeders, stables, dive shops, farms and brands.', h: 'Your business already collects the data. Most of it is forgotten.',
    give: ['Readings from tanks, habitats, machines or buildings you own', 'Records of what works, with customers removed', 'A place to test a device'],
    get: ['Every site’s records in one place', 'Devices matched to your work', 'A private build of your own, if you need one'],
    sell: 'Records your business owns, with staff and customers removed.', never: 'Customer lists. A private custom build stays outside The Citadel unless you opt in, strictly for research.', acc: ['store', 'service', 'venue', 'aqua', 'hatch', 'rstore', 'zoo', 'insect', 'machine', 'food'], more: ['See custom builds', '#builds'], join: 'business' }
];
let cur = 'individual';
const css = `<style>
.rl-t{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}.rl-t button{min-height:48px;padding:10px 20px;border:1px solid #a67c43;border-radius:99px;background:none;color:inherit;font-weight:600}.rl-t [aria-pressed=true]{background:#d8b06c;border-color:#d8b06c;color:#17120a}
.rl-b{margin-top:26px;display:grid;gap:24px}.rl-b h3{margin:0;font-size:clamp(25px,3.2vw,38px);line-height:1.12;max-width:22em}.rl-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px clamp(26px,4vw,56px)}
.rl-g section{border-top:2px solid var(--gold);padding-top:14px;display:grid;gap:8px;align-content:start}.rl-g h4{margin:0;font-size:20px;font-weight:600}.rl-g p,.rl-g ul{margin:0}
.rl-a{display:flex;flex-wrap:wrap;gap:8px 20px}.rl-a a{min-height:32px;display:inline-flex;align-items:center}
@media(max-width:760px){.rl-g{grid-template-columns:minmax(0,1fr)}.rl-t{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.rl-t button{padding:10px 8px}}
</style>`;
const list = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const body = () => { const r = L.find(x => x.id === cur), C = window.CITCORE; return `${window.CITSOC.part(r.id)}<div class="rl-g"><section><h4>You give</h4>${list(r.give)}</section><section><h4>You get</h4>${list(r.get)}</section><section><h4>You could sell, if you choose</h4><p>${r.sell}</p><p class="s mut">You own it, and say yes each time. Selling is not open yet.</p></section><section><h4>Please never add</h4><p>${r.never}</p></section></div>
<div><p style="margin:0 0 6px"><b>${r.acc.length > 1 ? 'Accounts that may fit you' : 'Your account'}</b></p><div class="rl-a">${r.acc.map(i => `<a href="#devices-${i}">${C.account(i).title}</a>`).join('')}</div></div>
<div class="row"><a class="btn go" href="#join" data-join="${r.join}">Join free</a>${r.more ? `<a class="btn" href="${r.more[1]}">${r.more[0]}</a>` : ''}<a class="btn" href="#citadelapp">Try the app</a></div>`; };
const html = () => `${css}<div class="w band stack" id="contributeas"><h2 style="font-size:clamp(32px,4.2vw,54px)">Contribute to The Citadel as</h2><div class="rl-t" role="group" aria-label="Contribute as">${L.map(r => `<button type="button" data-rl="${r.id}" aria-pressed="${r.id === cur}">${r.n}</button>`).join('')}</div><div class="rl-b" id="rl-b" aria-live="polite">${body()}</div></div>`;
const cards = () => `<div class="jc">${L.map(r => `<a href="#contribute-${r.id}"><b>As ${r.n[0].toLowerCase() + r.n.slice(1)}</b><span>${r.card}</span><u>Contribute</u></a>`).join('')}</div>`;
const enter = v => { const m = /^contribute-(\w+)$/.exec(v || ''); if (m && L.some(r => r.id === m[1])) cur = m[1]; };
document.addEventListener('click', e => { const b = e.target.closest('[data-rl]'); if (!b) return; cur = b.dataset.rl; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); document.getElementById('rl-b').innerHTML = body(); });
const views = page => Object.fromEntries(L.map(r => ['contribute-' + r.id, () => { enter('contribute-' + r.id); return page(); }]));
return { L, html, cards, views };
})();
