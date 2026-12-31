/* The Citadel demo: 30 invented contributors in named categories and sub-niches.
   MODE stays 'demo' until a real count exists. In 'live' mode pass {count} from the real backend; samples are then hidden. */
(function () {
  'use strict';
  const MODE = 'demo', NEED = 3;
  const CATS = [
    ['aquatic', 'Fish and aquariums', '#0b7c8b', 'REMORA', ['Goldfish', 'Discus', 'Reef tanks', 'Ponds']],
    ['divers', 'Divers', '#1f5fa8', 'REMORA DiveBot™', ['Leisure divers', 'Technical divers', 'Freedivers']],
    ['reptiles', 'Reptiles and amphibians', '#2c7d55', 'DRACO', ['Geckos', 'Bearded dragons', 'Tortoises', 'Vampire crabs and terrariums']],
    ['horses', 'Horses', '#8a5a24', 'In the making', ['Riding horses', 'Racehorses', 'Foals']],
    ['birds', 'Birds', '#b4631a', 'In the making', ['Parrots', 'Backyard poultry', 'Falcons']],
    ['pets', 'Dogs and cats', '#9a3f5c', 'In the making', ['Working dogs', 'Older cats']],
    ['people', 'People', '#5b4a9e', 'In the making. Health readings stay separate.', ['Runners', 'Sleep']]
  ];
  // [category, sub-niche, sample name, country, what they share]. Order is the order they join.
  const PEOPLE = [
    ['aquatic', 0, 'Keeper 1', 'Canada', 'Water temperature'], ['reptiles', 1, 'Keeper 2', 'Australia', 'Basking heat'], ['divers', 0, 'Diver 3', 'Egypt', 'Depth and water temperature'],
    ['aquatic', 0, 'Breeder 4', 'Jordan', 'Nitrate tests'], ['horses', 0, 'Owner 5', 'United Kingdom', 'Resting heart rate'], ['birds', 0, 'Owner 6', 'Brazil', 'Body weight'],
    ['aquatic', 2, 'Keeper 7', 'Germany', 'Salinity'], ['reptiles', 1, 'Breeder 8', 'United States', 'Body weight'], ['aquatic', 0, 'Keeper 9', 'Japan', 'Swimming activity'],
    ['divers', 0, 'Diver 10', 'Mexico', 'Air use'], ['pets', 0, 'Handler 11', 'Canada', 'Daily activity'], ['reptiles', 0, 'Keeper 12', 'France', 'Humidity'],
    ['horses', 0, 'Stable 13', 'Ireland', 'Daily activity'], ['aquatic', 1, 'Keeper 14', 'Canada', 'Water temperature'], ['reptiles', 1, 'Keeper 15', 'Spain', 'Light hours'],
    ['people', 0, 'Runner 16', 'Canada', 'Resting pulse'], ['divers', 0, 'Diver 17', 'Australia', 'Animals seen'], ['birds', 2, 'Falconer 18', 'Jordan', 'Body weight'],
    ['aquatic', 2, 'Keeper 19', 'United States', 'Alkalinity tests'], ['reptiles', 3, 'Keeper 20', 'Canada', 'Humidity'], ['birds', 0, 'Rescue 21', 'Spain', 'Sound at night'],
    ['horses', 0, 'Owner 22', 'Canada', 'Stable temperature'], ['aquatic', 2, 'Store 23', 'Netherlands', 'Water temperature'], ['divers', 1, 'Diver 24', 'Norway', 'Skin temperature'],
    ['aquatic', 3, 'Keeper 25', 'Japan', 'Oxygen'], ['birds', 0, 'Keeper 26', 'Australia', 'Food eaten'], ['divers', 2, 'Freediver 27', 'Greece', 'Dive time'],
    ['reptiles', 2, 'Keeper 28', 'Egypt', 'Basking heat'], ['horses', 1, 'Trainer 29', 'United Arab Emirates', 'Body temperature'], ['people', 1, 'Volunteer 30', 'Canada', 'Hours asleep']
  ].map(([c, s, name, land, gives], i) => ({ c, s, name, land, gives, i }));
  const TEASERS = [
    ['Horses', 'Early idea', 'A soft girth band for heart rate, warmth and movement, so a quiet change is noticed sooner.'],
    ['Birds', 'Early idea', 'A smart perch that weighs a bird each time it lands. No handling needed.'],
    ['Dogs and cats', 'Early idea', 'Gentle, wearable activity tracking, to be studied with vets first.'],
    ['People', 'Behind closed gates', 'Private wellness readings that you own. Health information keeps its own walls and stays apart from the animal Citadel.'],
    ['DRACO Marsh', 'Early design', 'Care for vampire crabs and planted terrariums, where land and water share one glass box.'],
    ['REMORA Navy concept', 'Research concept', 'One mask, one harness, one watch and a supervisor’s screen for working divers. CRTI is not affiliated with any navy.'],
    ['RavenHold', 'Exploring', 'A construction tablet that finds the most economical parts and guides the build in 3D.'],
    ['Energy Intelligence', 'Exploring', 'Watching solar panels the way we watch living things.'],
    ['Linguistix', 'Exploring', 'Listening to how a language changes, with the people who speak it.']
  ];
  const css = `.lv{display:grid;gap:22px}.lv-d{background:#fff3cf;color:#3a2a00;border:2px solid #b98500;border-radius:8px;padding:12px 16px;max-width:none!important}.lv-t{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:center}.lv-n{font-size:clamp(54px,9vw,96px);line-height:.95;font-weight:600;letter-spacing:-.04em;font-variant-numeric:tabular-nums;min-width:1.2em}
.lv-g{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:28px;align-items:center}.lv-g svg{width:100%;height:auto;display:block;background:#0d1c21;border-radius:10px}.lv-g text{font-family:"IBM Plex Sans",system-ui,sans-serif}.lv-s{display:grid;gap:14px;margin:0;border:0}.lv-s div{display:grid;grid-template-columns:3.2em minmax(0,1fr);gap:0 14px;align-items:center;border-bottom:1px solid var(--line);padding:0 0 12px}.lv-s dt{font-size:38px;line-height:1;font-variant-numeric:tabular-nums}.lv-s dd{font-size:16px}
.lv-f{display:flex;flex-wrap:wrap;gap:8px}.lv .lv-f button{font-weight:500;background:var(--bg);color:var(--ink);border:1px solid #87949a;min-height:44px;padding:8px 14px;gap:8px}.lv .lv-f button i{width:11px;height:11px;border-radius:50%;background:var(--c,#12191d)}.lv .lv-f [aria-pressed=true]{background:#12191d;color:#fff;border-color:#12191d}
.lv-c{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:26px 30px}.lv-c section{border-top:4px solid var(--c);padding-top:12px;display:grid;gap:8px;align-content:start}.lv-c h3 small{display:block;font-weight:400;color:var(--mut)}.lv-c ul{list-style:none;padding:0;gap:0}.lv-c li{border-bottom:1px solid var(--line);padding:8px 0;font-size:15px}.lv-c li span{color:var(--mut)}
.vis{background:#0d2a31;color:#fff}.vis .w{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:40px;align-items:center}.vis h2{font-size:clamp(32px,5vw,60px)!important;line-height:1.05}.vis p{color:#d5e6ea;font-size:19px}.pro .vis .btn{border-color:#fff;color:#fff}
.tz{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:28px 34px;margin-top:22px}.tz section{border-top:1px solid #a67c43;padding-top:12px;display:grid;gap:6px;align-content:start}.tz span{color:var(--gold);font-size:15px;font-weight:600}
@media(max-width:760px){.lv-g,.vis .w{grid-template-columns:minmax(0,1fr)}.lv-t{grid-template-columns:auto minmax(0,1fr);gap:14px}.lv-t label{grid-column:1/-1;grid-row:2}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  const cat = id => CATS.find(c => c[0] === id), niche = p => cat(p.c)[4][p.s];
  function stats(n) {
    const on = PEOPLE.slice(0, n), groups = {};
    on.forEach(p => (groups[p.c + p.s] = groups[p.c + p.s] || []).push(p));
    const g = Object.values(groups), open = g.filter(x => x.length >= NEED);
    return { on, open, links: g.reduce((a, x) => a + x.length * (x.length - 1) / 2, 0), niches: g.length };
  }
  function LIVING(el, opt) {
    opt = opt || {};
    if (MODE === 'live') { el.innerHTML = `<p class="lv-n">${Number(opt.count) || 0}</p><p>contributors in The Citadel</p>`; return; }
    let n = 30, f = '', timer = null;
    el.classList.add('lv');
    el.innerHTML = `<p class="lv-d"><b>This is a demo. None of it is real.</b> The 30 contributors, their animals and their readings are invented to show how The Citadel works. A live count will replace them once the beta opens.</p>
<div class="lv-t"><b class="lv-n" aria-live="off"></b><label for="lv-r"><span>sample contributors. Drag to watch The Citadel grow.</span><input type="range" id="lv-r" min="1" max="30" value="30"></label><button type="button" class="go" data-lp>Play from the start</button></div>
<div class="lv-g"><div data-lg></div><div><dl class="lv-s" data-ls></dl></div></div>
<div class="lv-f" role="group" aria-label="Category"><button type="button" data-lf="" aria-pressed="true">Everyone</button>${CATS.map(c => `<button type="button" data-lf="${c[0]}" aria-pressed="false" style="--c:${c[2]}"><i></i>${c[1]}</button>`).join('')}</div><div class="lv-c" data-lc></div>`;
    const q = s => el.querySelector(s);
    const hub = CATS.map((c, i) => { const a = (i / CATS.length * 360 - 90) * Math.PI / 180; return [300 + 165 * Math.cos(a), 250 + 140 * Math.sin(a), a]; });
    const pos = PEOPLE.map(p => { const k = CATS.findIndex(c => c[0] === p.c), mates = PEOPLE.filter(x => x.c === p.c).sort((a, b) => a.s - b.s || a.i - b.i), j = mates.indexOf(p), a = hub[k][2] + (j - (mates.length - 1) / 2) * .118; return [300 + 262 * Math.cos(a), 250 + 218 * Math.sin(a)]; });
    function graph() {
      const s = stats(n), dim = c => f && f !== c ? .16 : 1; let o = '';
      s.open.forEach(g => g.forEach((a, i) => g.slice(i + 1).forEach(b => { const A = pos[a.i], B = pos[b.i]; o += `<path d="M${A}Q${(A[0] + B[0]) / 2 * .86 + 42},${(A[1] + B[1]) / 2 * .86 + 35} ${B}" stroke="#ffd98a" stroke-width="2" fill="none" opacity="${dim(a.c)}"/>`; })));
      const wires = s.on.map(p => { const h = hub[CATS.findIndex(c => c[0] === p.c)]; return `<path d="M${h[0]} ${h[1]}L${pos[p.i]}" stroke="#7fb4c0" opacity="${.55 * dim(p.c)}"/>`; }).join('');
      const roads = CATS.map((c, i) => { const m = s.on.filter(p => p.c === c[0]).length; return `<path d="M300 250L${hub[i][0]} ${hub[i][1]}" stroke="${m ? '#fff' : '#38525a'}" stroke-width="${m ? 1.5 + m * .7 : 1}" opacity="${dim(c[0])}"/>`; }).join('');
      const dots = s.on.map(p => `<circle cx="${pos[p.i][0]}" cy="${pos[p.i][1]}" r="8" fill="${cat(p.c)[2]}" stroke="#fff" stroke-width="2" opacity="${dim(p.c)}"/>`).join('');
      const short = ['Fish', 'Divers', 'Reptiles', 'Horses', 'Birds', 'Dogs, cats', 'People'];
      const hubs = CATS.map((c, i) => { const m = s.on.filter(p => p.c === c[0]).length; return `<g opacity="${dim(c[0])}"><circle cx="${hub[i][0]}" cy="${hub[i][1]}" r="43" fill="${m ? c[2] : '#22363d'}"/><text x="${hub[i][0]}" y="${hub[i][1] - 1}" text-anchor="middle" fill="#fff" font-size="15" font-weight="600">${short[i]}</text><text x="${hub[i][0]}" y="${hub[i][1] + 20}" text-anchor="middle" fill="#fff" font-size="17">${m}</text></g>`; }).join('');
      q('[data-lg]').innerHTML = `<svg viewBox="0 0 600 500" role="img" aria-label="${n} sample contributors joined to seven categories around the Citadel">${o}${wires}${roads}${dots}${hubs}<path d="M262 288v-62h-6v-20h16v10h12v-10h32v10h12v-10h16v20h-6v62z" fill="#e2c48c"/><path d="M290 288v-16a10 10 0 0 1 20 0v16z" fill="#0d1c21"/><text x="300" y="250" text-anchor="middle" font-size="16" font-weight="600" fill="#1d1206">Citadel</text></svg>`;
      q('.lv-n').textContent = n;
      q('[data-ls]').innerHTML = [[s.niches, `sub-niche${s.niches === 1 ? '' : 's'} with someone in ${s.niches === 1 ? 'it' : 'them'}`], [s.links, 'pairs who watch the same kind of life and can learn from each other'], [s.open.length, `group${s.open.length === 1 ? '' : 's'} big enough to compare readings, shown in gold. This demo needs ${NEED}. The real Citadel would wait for more, to protect privacy.`]].map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');
      q('[data-lc]').innerHTML = CATS.filter(c => !f || c[0] === f).flatMap(c => (f ? c[4].map((t, i) => [t, s.on.filter(p => p.c === c[0] && p.s === i), c[3]]) : [[c[1], s.on.filter(p => p.c === c[0]), c[3]]]).map(([t, L, sub]) => `<section style="--c:${c[2]}"><h3>${t}<small>${sub}</small></h3>${f ? (L.length ? `<ul>${L.map(p => `<li><b>${p.name}</b> <span>${p.land}</span><br>Shares: ${p.gives.toLowerCase()}</li>`).join('')}</ul><p class="s">${L.length >= NEED ? `Each member can see how their readings compare with ${L.length - 1} others.` : `${NEED - L.length} more needed before readings can be compared.`}</p>` : '<p class="mut">Waiting for its first contributor.</p>') : `<p class="s">${c[4].map((x, i) => `${x} ${s.on.filter(p => p.c === c[0] && p.s === i).length}`).join(', ')}</p>`}</section>`)).join('');
    }
    const stop = () => { clearInterval(timer); timer = null; const b = q('[data-lp]'); if (b) b.textContent = 'Play from the start'; };
    q('#lv-r').oninput = e => { stop(); n = +e.target.value; graph(); };
    q('[data-lp]').onclick = () => { if (timer) return stop(); n = 1; q('[data-lp]').textContent = 'Pause'; graph(); q('#lv-r').value = n; timer = setInterval(() => { if (!el.isConnected || n >= 30) return stop(); n++; q('#lv-r').value = n; graph(); }, 420); };
    q('.lv-f').onclick = e => { const b = e.target.closest('[data-lf]'); if (!b) return; f = b.dataset.lf; el.querySelectorAll('[data-lf]').forEach(x => x.setAttribute('aria-pressed', x === b)); graph(); };
    graph();
  }
  LIVING.vision = () => `<div class="vis"><div class="w band"><h2>Watch over any living thing. Strengthen the Citadel.</h2><div class="stack"><p>A fish, a horse, a bird or a human. Every life you choose to monitor can teach the next person how to care for theirs. That is our vision for The Citadel.</p><p>You decide what is shared, and you can stop at any time.</p><div class="row"><a class="btn" href="#network">See how The Citadel grows</a></div></div></div></div>`;
  LIVING.teasers = () => `<div class="w band" id="teasers"><h2>In the making</h2><p class="lv-d" style="margin-top:14px"><b>These are teasers, not products.</b> They are loosely developed and still being made. Any of them may change or never be released, and none can be ordered.</p><div class="tz">${TEASERS.map(t => `<section><span>${t[1]}</span><h3>${t[0]}</h3><p>${t[2]}</p></section>`).join('')}</div></div>`;
  LIVING.CATS = CATS; LIVING.PEOPLE = PEOPLE; LIVING.stats = stats; window.LIVING = LIVING;
})();
