/* Every CRTI project in one list. The home page and the All projects page both draw it. No project is ranked above another.
   Row: id, name, group, state, one line, page on this site ('' = drawn here from the detail), detail {who, now, fit, app} */
(function () {
  'use strict';
  const GROUPS = [
    ['animals', 'Animals and diving'], ['know', 'Knowledge'], ['work', 'Business'], ['play', 'Entertainment']
  ];
  const P = [
    ['remora', 'REMORA for Fishkeepers', 'animals', 'Demo to try', 'Watches an aquarium’s water, and shows the tank as a live 3D model.', 'fishkeepers'],
    ['corals', 'REMORA for Corals', 'animals', 'Demo to try', 'A reef planner, and care for every kind of coral.', '', { who: 'Reef keepers, coral growers and coral stores.', now: 'A Corals section runs inside the REMORA demonstration, on simulated readings.', fit: 'Keepers of the same corals could compare growth and water, if they choose to share. Links to shops for corals, food and substrate are shown as shops, not as advice.', app: ['Open the REMORA app', 'https://claude.ai/artifact/GP1wf7mYVnVYWosFeA9RPC'] }],
    ['divers', 'REMORA DiveBot™', 'animals', 'Demo to try', 'Goggles and sensors that work as one, with an AI that reacts to live readings.', 'divers'],
    ['divereview', 'Dive Review', 'animals', 'Demo to try', 'Every number from a dive, and a choice about what to share.', 'dives'],
    ['navy', 'REMORA DiveBot™ DEEPWARD', 'animals', 'Research concept', 'Dive-team awareness for authorised units. No affiliation with any armed force.', 'navy'],
    ['draco', 'DRACO', 'animals', 'Demo to try', 'Heat, humidity and light for reptiles and amphibians.', 'draco'],
    ['marsh', 'DRACO Marsh', 'animals', 'Open to testers', 'Planted terrariums and vampire crabs, where land and water share one glass box.', 'marsh'],
    ['ward', 'RavenWard', 'know', 'Demo to try', 'A global veterinary Citadel, across languages.', 'vets'],
    ['horses', 'EQUIRA', 'animals', 'Concept', 'A girth band for heart rate, warmth and movement.', 'companions'],
    ['birds', 'RAVIARY', 'animals', 'Concept', 'A smart perch that weighs a bird each time it lands.', 'companions'],
    ['pets', 'Cats and dogs', 'animals', 'Concept', 'A light collar that learns a normal day.', 'companions'],
    ['mansions', 'CRTI Mini Mansions', 'work', 'Early concept', 'Small, portable luxury homes that come apart and become part of your future mansion.', 'mansions'],
    ['estate', 'Citadel Raven for Real Estate', 'work', 'Exploring', 'A private assistant that works for one real estate agent.', '', { who: 'Individual agents, starting in Ontario.', now: 'We are exploring it. There is no demonstration yet.', fit: 'The agent would own the assistant and everything it learns. Client information would stay apart from every other CRTI product.' }],
    ['spora', 'CRTI research hardware', 'animals', 'Open for orders', 'A petri dish that photographs itself and a microscope that records the session, both read by Raven in the Citadel Raven app.', 'spora'],
    ['law', 'HAMMURABI OS', 'work', 'Concept', 'The workspace where lawyers research, keep client files private, and add to The Citadel.', 'hammurabi'],
    ['forge', 'RavenForge', 'work', 'Demo to try', 'Train a model, build a new one, or make an AI employee.', 'forge'],
    ['intranet', 'Private intranet', 'work', 'Demo to try', 'A company’s own network and AI, on its own box.', 'intranet'],
    ['machines', 'Private computers', 'work', 'Made to order', 'Servers, home boxes and intranet-only machines.', 'machines'],
    ['vault', 'Raven Vault', 'work', 'Demo to try', 'Everyday money, savings and transfers, in 20 languages. Invented money for now.', 'vault'],
    ['hold', 'RavenHold', 'work', 'Exploring', 'A construction tablet that finds economical parts and guides the build in 3D.', '', { who: 'Builders, contractors and people planning their own project.', now: 'We are exploring it. A licensed professional would still have to approve any drawing.', fit: 'It would use a private assistant from RavenForge, trained on the builder’s own documents.' }],
    ['solar', 'Citadel Solar', 'know', 'Concept to try', 'Every solar panel watched by AI, and similar sites that learn from each other.', 'solar'],
        ['rides', 'Ride app', 'work', 'Early idea', 'A ride-hailing service that is still looking for its name.', '', { who: 'Riders and drivers.', now: 'An early idea without a name. It would need licences and insurance before any ride.', fit: 'One Citadel ID could one day cover rides as well as every other CRTI product.' }],
    ['auto', 'Automotive security', 'work', 'Early idea', 'Theft and tamper alerts for cars, starting around Toronto.', '', { who: 'Car owners in the Toronto area.', now: 'An early idea. Nothing has been built.', fit: 'It would share the alert system that the other products use.' }],
    ['marine', 'Marine Biology Program', 'know', 'Open to join', 'Shared studies of ocean and aquarium life.', 'marine'],
    ['herp', 'Herpetology Program', 'know', 'Open to join', 'Shared studies of reptiles and amphibians.', 'herp'],
    ['codex', 'The Dragon Codex', 'play', 'First plates to read', 'Real anatomy, taught through an animal that never lived.', 'codex'],
    ['lingua', 'Linguistix', 'know', 'Early idea', 'Listening to how a language changes, with the people who speak it.', '', { who: 'Speakers, students and researchers of language.', now: 'An early idea, looking for a research partner.', fit: 'A living language is watched like any living thing: with consent, over time, and by many people.' }],
    ['wyrm', 'Wyrmwright', 'play', 'Demo to try', 'Build a dragon that could really fly, then fly it.', 'wyrmwright'],
    ['fan', 'The Fan Hall', 'play', 'Open to join', 'An unofficial hall for lovers of great fantasy worlds.', 'fanhall'],
    ['studio', 'Rookspire Studios', 'play', 'Recruiting', 'Our independent game studio. Its first concept is The Last Rookery.', 'studio'],
    ['cast', 'RavenStage', 'play', 'Demo to try', 'Find auditions, rehearse a scene and meet agents who have been checked.', '', { app: ['Open the RavenStage app', 'https://claude.ai/artifact/1dKEUCUnbcLwoTRVk9W42o'], who: 'Aspiring actors, singers and other performers, and the agents and casting directors who look for them.', now: 'A working demonstration with invented roles and people. No price is set.', fit: 'It would use the same idea of a match that helps both sides, with each person in control of what is shown.' }],
    ['realm', 'RavenRealm', 'play', 'Early idea', 'Simulated worlds for creatures that never existed.', '', { who: 'Players, storytellers and curious students.', now: 'An early idea. Nothing has been built.', fit: 'It would borrow the anatomy of The Dragon Codex and the world of Rookspire Studios.' }]
  ].map(([id, name, group, state, line, to, more]) => ({ id, name, group, state, line, href: '#' + (to || 'project-' + id), to, more }));
  const css = `.pj{display:grid;gap:clamp(30px,4vw,52px);margin-top:30px}.pj-g{display:grid;grid-template-columns:minmax(0,250px) minmax(0,1fr);gap:10px 44px;align-items:start}.pro .pj-g h3{font-size:24px;padding-top:15px}.pj ul{list-style:none;margin:0;padding:0;gap:0;max-width:none;border-top:2px solid #a67c43}
.pj a{display:grid;grid-template-columns:minmax(0,15em) minmax(0,1fr) 9.500em;gap:4px 24px;align-items:baseline;padding:15px 8px;border-bottom:1px solid var(--line);color:inherit;text-decoration:none}.pj a b{font-size:19px;font-weight:600;line-height:1.3;text-decoration:underline;text-decoration-color:#a67c43;text-decoration-thickness:1px;text-underline-offset:5px}.pj a:hover{background:var(--wall)}.pj a:hover b{text-decoration-thickness:2px}.pj a i{font-style:normal;font-size:15px;color:var(--mut);text-align:end}.pj a i .pj-p{color:var(--ink);font-weight:400}.pj a i.on{color:var(--ok);font-weight:600}
@media(max-width:1000px){.pj-g{grid-template-columns:minmax(0,1fr)}}@media(max-width:680px){.pj a{grid-template-columns:minmax(0,1fr) auto;padding-inline:0}.pj a span{grid-column:1/-1;grid-row:2}}
.pro .ph.home h1{font:600 clamp(44px,6vw,84px)/1 Cinzel,Georgia,serif;letter-spacing:0;color:#f6ead2}.ph.home p.ctl{font:600 clamp(19px,2.2vw,25px)/1.3 Cinzel,Georgia,serif;color:#e2c48c;margin:14px 0 0}.ph.home p.ctl+p{margin-top:16px}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  const PRICE = { ward: 'Free between vets' };
  const LIVE = /Demo|to try|Made|Pre-order|Open to|Recruiting|to read/;
  const list = () => `<div class="pj">${GROUPS.map(([g, t]) => `<section class="pj-g"><h3>${t}</h3><ul>${P.filter(p => p.group === g).map(p => `<li><a href="${p.href}"><b>${p.name}</b><span>${p.line}</span><i class="${LIVE.test(p.state) ? 'on' : ''}">${p.state}${PRICE[p.id] ? `<br><span class="pj-p">${PRICE[p.id]}</span>` : ''}</i></a></li>`).join('')}</ul></section>`).join('')}</div>`;
  /* The page for a project that has none of its own yet */
  const detail = p => { const same = P.filter(x => x.group === p.group && x !== p).slice(0, 4), m = p.more; return `${m.app ? '' : '<p class="slab"><b>This is a teaser, not a product.</b> It is still in the making. It may change or never be released, and it cannot be ordered.</p>'}<dl><div><dt>Where it stands<span class="st">${p.state}</span></dt><dd>${m.now}</dd></div><div><dt>Who it is for</dt><dd>${m.who}</dd></div><div><dt>Its place in The Citadel</dt><dd>${m.fit}</dd></div></dl><h2>Interested in this one?</h2><p>Tell us what you would want from it. Early interest helps us decide what to build next.</p><div class="row">${m.app ? `<a class="btn go" href="${m.app[1]}" target="_blank" rel="noopener">${m.app[0]}</a>` : ''}<a class="btn ${m.app ? '' : 'go'}" href="#contact">Talk to us</a><a class="btn" href="#projects">All projects</a></div><h2>Nearby projects</h2><div class="pj" style="margin-top:0"><ul>${same.map(x => `<li><a href="${x.href}"><b>${x.name}</b><span>${x.line}</span><i class="${LIVE.test(x.state) ? 'on' : ''}">${x.state}</i></a></li>`).join('')}</ul></div>`; };
  window.PROJECTS = { P, GROUPS, list, detail, owns: v => /^project/.test(v) || P.some(p => p.to === v) };
})();

/* "Get the app" band. The apps are not in either store yet, so it says so. When a listing goes live, paste its address below and the button becomes a download link. RavenForge is left out on purpose. */
(function () {
  'use strict';
  const APPS = {
    remora: { n: 'REMORA™', web: 'https://claude.ai/artifact/GP1wf7mYVnVYWosFeA9RPC', ios: '', play: '', on: ['remora', 'fishkeepers', 'project-corals'] },
    dive: { n: 'REMORA DiveBot™', web: 'https://claude.ai/artifact/CorUYH37Waxm5fi52eV7K4', ios: '', play: '', on: ['divers'] },
    draco: { n: 'DRACO™', web: 'https://claude.ai/artifact/L6GW4w2sksk2hztbQSfhoe', ios: '', play: '', on: ['draco', 'marsh'] },
    vault: { n: 'Raven Vault™', web: 'https://claude.ai/artifact/5WPD8t5n79dJTob262bwSw', ios: '', play: '', on: ['vault'] },
    stage: { n: 'RavenStage™', web: 'https://claude.ai/artifact/1dKEUCUnbcLwoTRVk9W42o', ios: '', play: '', on: ['project-cast'] }
  };
  const st = document.createElement('style'); st.textContent = '.ga{background:#0c1318;color:#eef6f8;border-block:1px solid #a67c43}.ga .w{display:flex;flex-wrap:wrap;gap:18px 40px;align-items:center;justify-content:space-between;padding-block:26px}.ga h2{font-size:clamp(21px,2.6vw,28px);margin:0;color:#fff}.ga p{color:#c5d3d9;margin-top:5px}.ga .gb{display:flex;flex-wrap:wrap;gap:12px}.ga .gs{display:flex;gap:12px;align-items:center;min-height:60px;padding:8px 20px 8px 15px;border-radius:10px;border:1px solid #8b979e;background:#000;color:#fff;text-decoration:none;line-height:1.15}.ga .gs svg{width:28px;height:34px;flex:none}.ga .gs small{display:block;font-size:13px;color:#cfd8dc;margin-bottom:2px}.ga .gs b{font:600 19px "IBM Plex Sans",system-ui,sans-serif}.ga a.gw{color:#ffd993}'; document.head.append(st);
  const phone = k => `<svg viewBox="0 0 28 34" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="2" width="18" height="30" rx="${k ? 2.5 : 5}"/>${k ? '<circle cx="14" cy="6.500" r="1" fill="currentColor"/>' : '<path d="M11.500 5.500h5"/>'}<path d="M14 12v9M10.500 18l3.500 3.500 3.500-3.500M10 26h8"/></svg>`;
  const b = (url, k, store) => url ? `<a class="gs" href="${url}" target="_blank" rel="noopener">${phone(k)}<span><small>Download now on</small><b>${store}</b></span></a>` : `<span class="gs">${phone(k)}<span><small>Coming soon to</small><b>${store}</b></span></span>`;
  const band = a => { const live = a.ios || a.play; return `<div class="w"><div><h2>${a.n} on your phone</h2><p>${live ? 'Download it, or use the web version.' : 'The phone app is not released yet.'} <a class="gw" href="${a.web}" target="_blank" rel="noopener">Try the web demo now</a></p></div><div class="gb">${b(a.ios, 0, 'App Store')}${b(a.play, 1, 'Google Play')}</div></div>`; };
  const put = () => { const m = document.getElementById('main'); if (!m || !m.firstElementChild) return; const v = location.hash.slice(1) || 'home', a = Object.values(APPS).find(x => x.on.includes(v)), old = m.querySelector(':scope>.ga'); if (old && (!a || old.dataset.v !== v)) old.remove(); if (!a || m.querySelector(':scope>.ga')) return; const s = document.createElement('section'); s.className = 'ga'; s.dataset.v = v; s.setAttribute('aria-label', 'Get the ' + a.n + ' app'); s.innerHTML = band(a); const f = m.firstElementChild; if (f.id === 'rdive' || m.children.length < 2) m.append(s); else { let q = f; while (q && q.offsetHeight < 200 && q.nextElementSibling) q = q.nextElementSibling; q.after(s); } };
  const go = () => { const m = document.getElementById('main'); if (!m) return; new MutationObserver(put).observe(m, { childList: true }); put(); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
})();
