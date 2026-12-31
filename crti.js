/* CRTI shared kit, used by REMORA and DRACO: saving, research projects, reservations, partner enquiries, staff desk, membership.
   Usage: const C = CRTI({product, S, save, draw, cfg}); then C.views.x(), C.click(), C.change(), C.submit(), C.connect(). */
window.CRTI = function (app) {
  'use strict';
  const { S, cfg } = app, $ = i => document.getElementById(i), P = app.product;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let db = null, uid = null, dl = null, ready = false, mine = null, partner = null, rows = null, stages = {}, sampleDesk = false, open = 0, tt, armed = '';
  S.projects = S.projects || []; S.ref = S.ref || Math.random().toString(36).slice(2, 8).toUpperCase();
  const toast = t => { $('toast').textContent = t; clearTimeout(tt); tt = setTimeout(() => $('toast').textContent = '', 4200); };
  const sure = (k, b) => { if (armed === k) { armed = ''; return true; } armed = k; b.textContent = 'Tap again to confirm'; setTimeout(() => { if (armed === k) armed = ''; }, 4000); return false; };
  async function put(name, text) { if (dl) { try { await dl.save({ filename: name, data: new Blob([text], { type: 'text/plain' }) }); } catch { /* cancelled */ } return; } try { await navigator.clipboard.writeText(text); toast('Copied to your clipboard.'); } catch { toast('Could not copy.'); } }
  const cell = v => { v = String(v ?? ''); if (/^[=+@\t\r]|^-(?!\d)/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const csv = r => r.map(x => x.map(cell).join(',')).join('\n');
  const opts = (a, v) => a.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('');
  const checks = (n, a, on = []) => a.map(o => `<label class="c"><input type="checkbox" name="${n}" value="${esc(o)}" ${on.includes(o) ? 'checked' : ''}> ${esc(o)}</label>`).join('');
  const bars = list => { const m = Math.max(1, ...list.map(x => x[1])); return list.slice(0, 8).map(([l, n]) => `<div><p class="row sp s"><span>${esc(l)}</span><b>${n}</b></p><div style="height:9px;background:var(--up);border-radius:3px"><i style="display:block;height:100%;width:${n / m * 100}%;background:var(--sea);border-radius:3px"></i></div></div>`).join('') || '<p class="mut">Nothing yet.</p>'; };
  const picked = n => [...document.querySelectorAll(`[name="${n}"]:checked`)].map(e => e.value);
  const okMail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  const SAMPLE = () => cfg.segments.flatMap((s, i) => Array.from({ length: [9, 4, 3, 2, 3, 2][i] || 2 }, (_, k) => ({ segment: s, name: 'Sample ' + (i * 9 + k + 1), email: 'sample@example.com', country: ['Canada', 'United States', 'Canada', 'United Kingdom'][k % 4], habitat: cfg.habitats[(i + k) % cfg.habitats.length], count: 1 + (k * i) % 7, features: cfg.features.filter((_, f) => (f + k + i) % 3 === 0), id: 's' + i + k })));
  const STAGES = ['Reserved', 'Contacted', 'Ready to pay', 'Not now'];

  const views = {
    projects() {
      const p = S.projects[open];
      return `<div class="row sp"><h2>Research projects</h2><button class="go" data-k="newp">New project</button></div>${S.projects.length ? `<label>Project<select id="k-pick">${S.projects.map((x, i) => `<option value="${i}" ${i === open ? 'selected' : ''}>${esc(x.title)}</option>`).join('')}</select></label>` : '<p class="mut">Start with one question your readings could answer. Projects are saved in this browser.</p>'}
${p ? `<section class="stack"><label>Title<input data-p="title" value="${esc(p.title)}"></label><div class="two"><label>Objective<textarea data-p="objective">${esc(p.objective)}</textarea></label><label>Hypothesis<textarea data-p="hypothesis">${esc(p.hypothesis)}</textarea></label><label>What you change<input data-p="change" value="${esc(p.change)}"></label><label>What you measure<input data-p="measure" value="${esc(p.measure)}"></label><label>References, one per line<textarea data-p="refs">${esc(p.refs)}</textarea></label><label>Your role<select data-p="role">${opts(['Lead', 'Professor', 'Researcher', 'Student'], p.role)}</select></label></div>
<label class="c"><input type="checkbox" data-pc="ethics" ${p.ethics ? 'checked' : ''}> Animal ethics approval is confirmed, or this project only observes normal care</label></section>
<section class="stack"><h3>Observations</h3><div class="ask"><input id="k-obs" maxlength="500" aria-label="Observation" placeholder="What did you see or measure?"><button data-k="addo" ${p.ethics ? '' : 'disabled'}>Add</button></div>${p.ethics ? '' : '<p class="s mut">Confirm the line above before you log observations.</p>'}<label>Attach a photo or microscope image<input type="file" id="k-img" accept="image/png,image/jpeg,image/webp" ${p.ethics ? '' : 'disabled'}></label>
${p.obs.slice().reverse().map(o => `<div class="slab stack"><p>${esc(o.t)}</p>${o.img && /^data:image\/jpeg;base64,/.test(o.img) ? `<img src="${esc(o.img)}" alt="Attached observation" style="max-width:240px;border-radius:6px">` : ''}<p class="s mut">${new Date(o.ts).toLocaleString()}. Conditions then: ${esc(o.env)}. <span class="tag">${esc(o.label)}</span></p></div>`).join('') || '<p class="mut">None yet.</p>'}</section>
<div class="row"><button data-k="expp">Export dataset (CSV)</button><button class="q" data-k="delp">Delete project</button></div>` : ''}`;
    },
    reserve() {
      const r = mine || {};
      return `<h2>Join the ${P} list</h2><p class="mut">Free, and not an order. Nothing here is on sale until it passes its tests. We write to you when there is something to test or to buy, and you can withdraw at any time.</p>${mine ? '<p class="slab">You are on the list. You can update your details or withdraw at any time.</p>' : ''}
<form id="k-res" class="stack"><label>I am a<select id="r-seg">${opts(cfg.segments, r.segment)}</select></label><div class="two"><label>Name<input id="r-name" autocomplete="name" maxlength="100" required value="${esc(r.name)}"></label><label>Email<input id="r-mail" type="email" autocomplete="email" maxlength="160" required value="${esc(r.email)}"></label><label>Country<input id="r-land" autocomplete="country-name" maxlength="60" required value="${esc(r.country || 'Canada')}"></label><label>${cfg.habLabel}<select id="r-hab">${opts(cfg.habitats, r.habitat)}</select></label><label>How many might you want?<input id="r-n" type="number" min="1" max="10000" required value="${esc(r.count || 1)}"></label><label>Organization, if any<input id="r-org" maxlength="120" value="${esc(r.org)}"></label></div><label>What will you use it for?<textarea id="r-use" maxlength="800">${esc(r.use)}</textarea></label><fieldset style="border:0;padding:0;margin:0"><legend class="s mut">What matters most to you?</legend>${checks('r-f', cfg.features, r.features)}</fieldset>
<label class="c"><input type="checkbox" id="r-ok" required ${mine ? 'checked' : ''}> CRTI may store these details to manage my place on the list</label><label class="c"><input type="checkbox" id="r-news" ${r.news ? 'checked' : ''}> Also email me product news (optional)</label><div class="row"><button class="go" ${db && uid ? '' : 'disabled'}>${mine ? 'Update my details' : 'Join the list'}</button>${mine ? '<button type="button" class="q" data-k="unres">Withdraw</button>' : ''}</div><p id="r-msg" class="s mut" role="status">${db && uid ? '' : ready ? 'Reservations need you to be signed in to Claude with access to this page.' : 'Connecting…'}</p></form>`;
    },
    universities() {
      const r = partner || {};
      return `<h2>University partnerships</h2><p class="mut">We are looking for independent validation, not endorsements. ${P} has no university partners to announce.</p><div class="two"><section class="stack"><h3>What we can offer</h3><p>A defined question, a prototype to test, and data with its calibration history.</p><h3>What you keep</h3><p>The right to publish, including results that do not favour us. Intellectual property terms are agreed in writing first.</p><h3>What must come first</h3><p>Your institution’s animal ethics approval, and a named supervisor.</p></section>
<form id="k-uni" class="stack slab"><label>I am a<select id="u-role">${opts(['Professor', 'Graduate researcher', 'Undergraduate student', 'Laboratory', 'Veterinary faculty', 'Commercialization office'], r.role)}</select></label><label>Name<input id="u-name" maxlength="100" required value="${esc(r.name)}"></label><label>Institution email<input id="u-mail" type="email" maxlength="160" required value="${esc(r.email)}"></label><label>Institution and department<input id="u-inst" maxlength="160" required value="${esc(r.inst)}"></label><label>Research interest<textarea id="u-int" maxlength="1500" required>${esc(r.interest)}</textarea></label><label class="c"><input type="checkbox" required ${partner ? 'checked' : ''}> CRTI may contact me about this enquiry</label><button class="go" ${db && uid ? '' : 'disabled'}>${partner ? 'Update enquiry' : 'Send enquiry'}</button><p id="u-msg" class="s mut" role="status">${db && uid ? '' : ready ? 'Sending needs you to be signed in with access to this page.' : 'Connecting…'}</p></form></div>`;
    },
    desk() {
      const R = sampleDesk ? SAMPLE() : rows, c = k => { const m = {}; (R || []).forEach(r => [].concat(r[k] || []).forEach(v => m[v] = (m[v] || 0) + 1)); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
      if (!R) return `<h2>Staff desk</h2><p>${rows === null && ready && db ? 'Loading reservations…' : 'Only the owner of this page can see reservations.'}</p><button data-k="samp" style="justify-self:start">Preview with sample data</button>`;
      const st = STAGES.map(s => [s, R.filter(r => (stages[r.id] || 'Reserved') === s).length]), pay = R.length ? Math.round(st[2][1] / R.length * 100) : 0;
      return `<div class="row sp"><h2>Staff desk</h2><button data-k="samp">${sampleDesk ? 'Show real reservations' : 'Preview with sample data'}</button></div>${sampleDesk ? '<p class="tag w" style="justify-self:start">Sample data, not real customers</p>' : ''}
<div class="reads"><div><b>${R.length}</b><span class="s mut">Reservations</span></div><div><b>${R.reduce((s, r) => s + (+r.count || 0), 0)}</b><span class="s mut">${cfg.unitLabel}</span></div><div><b>${pay}%</b><span class="s mut">Ready to pay</span></div><div><b>${R.filter(r => r.news).length}</b><span class="s mut">Agreed to news</span></div></div>
<div class="two"><section class="stack"><h3>Who they are</h3>${bars(c('segment'))}</section><section class="stack"><h3>What they want</h3>${bars(c('features'))}</section><section class="stack"><h3>${cfg.habLabel}</h3>${bars(c('habitat'))}</section><section class="stack"><h3>Countries</h3>${bars(c('country'))}</section></div>
<section class="stack"><h3>People</h3>${R.slice(0, 200).map(r => `<div class="slab row sp"><div><b>${esc(r.name)}</b><p class="s mut">${esc(r.email)}. ${esc(r.segment)}, ${esc(r.count)}, ${esc(r.country)}${r.org ? ', ' + esc(r.org) : ''}</p>${r.use ? `<p class="s">${esc(r.use)}</p>` : ''}</div><select data-stage="${esc(r.id)}" aria-label="Stage for ${esc(r.name)}" style="width:auto" ${sampleDesk ? 'disabled' : ''}>${opts(STAGES, stages[r.id] || 'Reserved')}</select></div>`).join('') || '<p class="mut">No reservations yet. Share the page to collect the first one.</p>'}</section>${R.length ? '<button data-k="expr" style="justify-self:start">Export (CSV)</button>' : ''}`;
    },
    membership() {
      return `<h2>Membership</h2><p class="mut">Planned tiers. Nothing is charged, and prices are not set. Safety alarms stay free in every tier.</p><div class="two">${cfg.tiers.map(t => `<section class="slab stack"><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p><button data-k="tier" data-t="${esc(t[0])}">${S.tier === t[0] ? 'Interest noted' : 'I would want this'}</button></section>`).join('')}</div><section class="slab stack"><h3>Invite another keeper</h3><p>Your code is <b>${S.ref}</b>. Referral rewards are planned and not active yet.</p><button data-k="ref" style="justify-self:start">Copy invitation</button></section>`;
    }
  };
  function click(b) {
    const k = b.dataset.k, p = S.projects[open]; if (!k) return false;
    if (k === 'newp') { S.projects.push({ title: 'New project', objective: '', hypothesis: '', change: '', measure: '', refs: '', role: 'Lead', ethics: false, obs: [] }); open = S.projects.length - 1; app.save(); app.draw(); }
    else if (k === 'addo') { const t = $('k-obs').value.trim(); if (t) { p.obs.push({ t, ts: Date.now(), env: cfg.env(), label: 'Entered by hand' }); app.save(); app.draw(); } }
    else if (k === 'delp') { if (sure('delp', b)) { S.projects.splice(open, 1); open = 0; app.save(); app.draw(); } }
    else if (k === 'expp') put('project-dataset.csv', csv([['project', 'hypothesis', 'time', 'observation', 'conditions', 'source label', 'ethics confirmed'], ...p.obs.map(o => [p.title, p.hypothesis, new Date(o.ts).toISOString(), o.t, o.env, o.label, p.ethics])]));
    else if (k === 'samp') { sampleDesk = !sampleDesk; app.draw(); }
    else if (k === 'expr') put('reservations.csv', csv([['name', 'email', 'segment', 'country', 'habitat', 'count', 'features', 'organization', 'use', 'news', 'stage'], ...(sampleDesk ? SAMPLE() : rows).map(r => [r.name, r.email, r.segment, r.country, r.habitat, r.count, (r.features || []).join('; '), r.org, r.use, !!r.news, stages[r.id] || 'Reserved'])]));
    else if (k === 'tier') { S.tier = b.dataset.t; app.save(); app.draw(); }
    else if (k === 'ref') navigator.clipboard.writeText(`Join me on ${P} by CRTI. My code is ${S.ref}.`).then(() => toast('Copied.'), () => toast('Could not copy.'));
    else if (k === 'unres') { if (sure('unres', b)) db.doc('reservations/' + uid).delete().then(() => toast('Withdrawn. Your details are deleted.'), () => toast('Could not withdraw. Try again.')); }
    return true;
  }
  function change(t) {
    const p = S.projects[open];
    if (t.id === 'k-pick') { open = +t.value; app.draw(); return true; }
    if (t.dataset.pc) { p[t.dataset.pc] = t.checked; app.save(); app.draw(); return true; }
    if (t.dataset.stage) { db.doc('desk/' + t.dataset.stage).set({ stage: t.value }).catch(() => toast('Could not save the stage.')); return true; }
    if (t.id === 'k-img') { const f = t.files[0]; if (!f) return true; const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const s = Math.min(1, 480 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); p.obs.push({ t: f.name, img: c.toDataURL('image/jpeg', .7), ts: Date.now(), env: cfg.env(), label: 'Entered by hand' }); if (app.save() === false) { p.obs.pop(); toast('No space left in this browser for more images.'); } app.draw(); }; im.onerror = () => toast('That image could not be read.'); im.src = u; return true; }
    return false;
  }
  function input(t) { if (t.dataset.p) { S.projects[open][t.dataset.p] = t.value; app.save(); return true; } return false; }
  async function submit(f) {
    const btn = f.querySelector('button.go');
    if (f.id === 'k-res') {
      const v = { segment: $('r-seg').value, name: $('r-name').value.trim(), email: $('r-mail').value.trim(), country: $('r-land').value.trim(), habitat: $('r-hab').value, count: Math.max(1, Math.min(10000, +$('r-n').value || 1)), org: $('r-org').value.trim(), use: $('r-use').value.trim(), features: picked('r-f'), news: $('r-news').checked, product: P, ts: Date.now() };
      if (!v.name || !okMail(v.email)) { $('r-msg').textContent = 'Check your name and email address.'; return true; }
      btn.disabled = true; try { await db.doc('reservations/' + uid).set(v); mine = v; app.draw(); toast('Reserved. Nothing was charged.'); } catch { $('r-msg').textContent = 'Could not save. Your details are still here, so try again.'; btn.disabled = false; } return true;
    }
    if (f.id === 'k-uni') {
      const v = { role: $('u-role').value, name: $('u-name').value.trim(), email: $('u-mail').value.trim(), inst: $('u-inst').value.trim(), interest: $('u-int').value.trim(), ts: Date.now() }; if (!okMail(v.email)) { $('u-msg').textContent = 'Check the email address.'; return true; }
      btn.disabled = true; try { await db.doc('partners/' + uid).set(v); partner = v; app.draw(); toast('Enquiry sent.'); } catch { $('u-msg').textContent = 'Could not send. Try again.'; btn.disabled = false; } return true;
    }
    return false;
  }
  async function connect(on) {
    const u = n => window.claude && claude.use ? claude.use(n).catch(() => null) : Promise.resolve(null), busy = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName); };
    const re = v => { if (v.includes(S.view) && !busy()) app.draw(); };
    u('sample').then(x => { on.sample && on.sample(x); }); u('downloads').then(x => dl = x);
    const [d, who] = await Promise.all([u('db'), u('user')]); db = d; if (db && who) try { uid = await who.id(); } catch { uid = null; } ready = true; re(['reserve', 'universities', 'desk', 'careers']); if (!db) return; on.db && on.db(db);
    if (uid) { db.doc('reservations/' + uid).onSnapshot(s => { mine = s.exists ? s.data() : null; re(['reserve']); }, () => { }); db.doc('partners/' + uid).onSnapshot(s => { partner = s.exists ? s.data() : null; re(['universities']); }, () => { }); }
    db.collection('reservations').limit(1000).onSnapshot(s => { rows = s.docs.map(x => ({ ...x.data(), id: x.id })); re(['desk']); }, () => { rows = undefined; re(['desk']); });
    db.collection('desk').limit(1000).onSnapshot(s => { stages = {}; s.docs.forEach(x => stages[x.id] = x.data().stage); re(['desk']); }, () => { });
  }
  return { views, click, change, input, submit, connect, toast, sure, put, csv, esc, opts, bars, get db() { return db; }, get uid() { return uid; }, get ready() { return ready; } };
};
