/* The REMORA BCD's main control panel: one touch screen on the shoulder strap, and one calm voice.
   It is situational only. It shows where you are now, what is normal at that depth, and a few answers to tap.
   Everything else (identifying animals, questions, settings, the dive log) belongs to the goggles or the companion app.
   Every reading here is simulated. Nothing on this screen can inflate, vent or release anything, and no such control may be added.
   It does not plan decompression and it does not diagnose. */
import { SensorHub, SimulatedDive, DIVE, atmAt, clock } from './sensors.js';
import { createSound } from './sound.js';

export const KINDS = { scuba: { name: 'Reef dive', planned: 18, max: 20 }, tech: { name: 'Deep dive', planned: 30, max: 31 }, navy: { name: 'Marine team', planned: 18, max: 20 } };
export const NARCOSIS_FROM = 28; // metres. Some divers on air notice it from about 30, and it differs between people
export const COACH = { rise: 25, settle: 12, hold: 1.5, patience: 40 }; // beats above resting, beats above resting again, seconds up before it speaks, seconds before it says to end the dive

/* What a normal dive looks like at this depth, in one line */
export const normal = (d) => d < .5 ? 'At the surface. Check your buddy, your air and your releases.'
  : d < 6 ? 'Pressure changes fastest here. Equalize every metre.' : d < 12 ? 'Your suit thins and you sink faster. Red starts to fade.'
    : d < 20 ? 'Colours turn blue. Slow breaths, steady depth.' : d < NARCOSIS_FROM ? 'Colder and darker. Air goes quickly, so check it often.' : 'Nitrogen narcosis can cloud your thinking. Stay close to your buddy.';
/* The sums, all from readings. rate is bar per minute as measured. Null when it cannot be worked out. */
export function sums({ depth, tank, rate }) {
  const ok = Number.isFinite(depth), up = ok ? depth / (DIVE.up * 60) + (depth > 10 ? DIVE.stopFor / 60 : 0) : null;
  return { faster: ok ? atmAt(depth) : null, oxygen: ok ? atmAt(depth) * 1.01325 * .209 : null, up: up === null ? null : Math.ceil(up), air: ok && Number.isFinite(tank) && rate > .2 && depth > 1 ? Math.max(0, Math.floor((tank - DIVE.reserve) / rate)) : null };
}
export const SAFETY = { // always spoken, whatever the sound setting
  heart: (h, r) => `Easy. Don’t panic. Your heart rate is ${h}, up from ${r}. Stop, and hold still.`, breathe: 'Control your breathing. Out, long and slow. And in. Never hold it.',
  air: (b) => `Working hard burns through air. You have ${b} bar. Check your gauge.`, narcosis: (d) => `You are at ${d} metres. Nitrogen narcosis can cloud your thinking here. Do you feel clear?`,
  strange: 'Signal your buddy. Rise together, slowly, until your head clears. If it does not clear, end the dive.', still: 'It is still high. Signal your buddy, and end the dive together, slowly.',
  reserve: 'Your tank is at reserve. Signal your buddy, and start up.', limit: 'This is your planned depth. No deeper.', ears: 'Stop. Rise a little until it eases, then try again gently. Never force it.',
  help: 'Signal your buddy now. Share air if you need it. Go up the way you were trained, and keep breathing.', wait: (h) => `Not yet. Your heart rate is ${h}. Float, and breathe easy first.`, stop: 'Five metres. Safety stop. Hold here for three minutes.', heartLost: 'I have lost your heart rate. I will not guess it.',
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const disc = `<svg class="pn-disc" viewBox="0 0 80 104" aria-hidden="true"><ellipse cx="40" cy="52" rx="36" ry="49"/><path d="M40 8v88"/>${[...Array(11)].map((_, i) => { const y = 14 + i * 7.6, w = 33 * Math.sqrt(1 - ((y - 52) / 47) ** 2); return `<path class="r" style="--i:${Math.abs(i - 5)}" d="M${(40 - w).toFixed(1)} ${(y + 3).toFixed(1)}L40 ${(y - 2).toFixed(1)}L${(40 + w).toFixed(1)} ${(y + 3).toFixed(1)}"/>`; }).join('')}</svg>`;
/* The answers a diver can tap. The set follows the situation. */
const ANSWERS = { ready: [['go', 'We are ready'], ['notyet', 'Not yet']], dive: [['ok', 'I’m OK'], ['ears', 'Ears hurt'], ['strange', 'I feel strange'], ['help', 'Help', 'red']], heart: [['calm', 'I’m OK now'], ['help', 'Help', 'red']], clear: [['clear', 'I feel clear'], ['strange', 'I feel strange', 'red']] };

export function mountPanel(root, { bare = false, hud = false, onStep = null } = {}) {
  const hub = new SensorHub(), sim = new SimulatedDive(), sound = createSound(), off = new AbortController();
  let kind = 'scuba', mood = 'ready', line = '', on = false, live = !bare, audio = true, said = {}, now = 0, woke = 0, talkTo = 0, spoke = -9, last = 0, raf = 0, dead = false, drawn = 0, html = '', queue = [], rest = 0, high = 0, coach = null, marks = [], beats = [], held = false, five = 0, lost = false;
  hub.now = () => now * 1000; hub.attach(sim);
  root.classList.add(hud ? 'hd' : 'pn'); root.innerHTML = `${hud ? '<div class="hd-scr"></div>' : '<div class="pn-dev"><i class="pn-strap a"></i><i class="pn-strap b"></i><div class="pn-case"><i class="pn-key a"></i><i class="pn-key b"></i><div class="pn-scr"></div></div></div>'}${bare ? '' : `<div class="pn-side"><h2>Dive with it</h2><p>Wake the panel, choose a dive and go down. Press Swim hard to raise the heart rate, and REMORA talks the diver down.</p><div class="pn-seg" role="group" aria-label="Kind of dive">${Object.entries(KINDS).map(([k, m]) => `<button type="button" data-kind="${k}">${m.name}</button>`).join('')}</div><div class="pn-seg" role="group" aria-label="Depth"><button type="button" data-order="down">Descend</button><button type="button" data-order="hold">Hold</button><button type="button" data-order="up">Ascend</button></div><div class="pn-seg"><button type="button" data-effort>Swim hard</button><button type="button" data-heart>Unplug heart sensor</button><button type="button" data-again>New dive</button></div><p class="pn-fine">These buttons move the pretend diver. They are not on the panel. Time runs ${DIVE.speed} times faster than life.</p></div>`}<p class="pn-sr" role="status" aria-live="polite"></p>`;
  const $ = (s) => root.querySelector(s), scr = $(hud ? '.hd-scr' : '.pn-scr'), v = (c) => hub.value(c), t = (c) => hub.text(c), K = () => KINDS[kind], R = Math.round;
  sound.setVolume(.5); // calm, not loud
  /* must: a safety line. It is spoken even when the diver has turned sound off. */
  function say(text, must = false) { line = text; spoke = now; talkTo = now + .6 + text.length / 14; if (live && (audio || must)) { sound.fx(must ? 'note' : 'select'); sound.say(text); } $('.pn-sr').textContent = text; paint(); }
  const once = (k, text, must) => { if (!said[k]) { said[k] = 1; queue.push([text, must]); } };
  const rate = () => { const a = marks[0], b = marks.at(-1); return a && b[0] - a[0] > 20 ? (a[1] - b[1]) / (b[0] - a[0]) * 60 : 0; };
  const state = () => coach ? 'heart' : mood === 'clear' ? 'clear' : v('tank') !== null && v('tank') <= DIVE.reserve ? 'low' : 'dive';
  const situation = () => { const d = v('depth'); if (d === null) return 'I have no depth reading. Use your dive computer.'; if (d < .5) return 'You are at the surface.'; const s = sums({ depth: d, tank: v('tank'), rate: rate() }); return `${R(d)} metres. ${v('ambient').toFixed(1)} bar of pressure. Water, ${v('water') === null ? 'no reading' : R(v('water')) + ' degrees'}. ${s.air === null ? '' : `About ${s.air} minutes of air before your reserve.`}`; };
  function view() {
    if (hud) { const a = on ? ANSWERS[coach ? 'heart' : mood] : null; return a ? a.slice(0, 2).map(([k, n], i) => `<button type="button" data-ans="${k}">${i ? n + ' ▶' : '◀ ' + n}</button>`).join('') : '<button type="button" data-wake>Switch on the display</button>'; }
    if (!on) return `<button type="button" class="pn-wake" data-wake>${disc}<b>REMORA</b><span>Tap to wake</span></button>`;
    const d = v('depth'), s = sums({ depth: d, tank: v('tank'), rate: rate() }), st = state(), set = ANSWERS[coach ? 'heart' : mood], fast = coach || rest && v('heart') > rest + COACH.rise;
    const line2 = beats.length > 2 ? `<svg class="pn-line" viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true"><polyline points="${beats.map((h, i) => `${(i / (beats.length - 1) * 200).toFixed(1)},${(42 - Math.max(0, Math.min(1, (h - 60) / 80)) * 40).toFixed(1)}`).join(' ')}"/></svg>` : '';
    return `<div class="pn-bar"><b>REMORA</b><span class="pn-sim">Simulated</span><button type="button" data-audio aria-pressed="${audio}">${audio ? 'Sound on' : 'Safety only'}</button></div>
<div class="pn-now" data-tell><button type="button" class="pn-depth" data-tell aria-label="Tell me my situation"><b>${t('depth')}</b><small>metres</small></button><dl><div><dt>Pressure</dt><dd>${t('ambient')}<small>bar</small></dd></div><div><dt>Water</dt><dd>${t('water')}<small>°C</small></dd></div><div class="${st === 'low' ? 'hot' : ''}"><dt>Tank</dt><dd>${t('tank')}<small>bar</small></dd></div><div class="${fast ? 'hot' : ''}"><dt>Heart</dt><dd>${t('heart')}<small>${v('heart') === null ? '' : 'bpm'}</small></dd></div></dl></div>
${coach ? `<div class="pn-calm"><div class="pn-breath">${disc}</div><div><h4>${(now - coach.at) % 10 < 6 ? 'Breathe out' : 'Breathe in'}</h4>${line2}<p>Resting, this dive: ${R(rest)} bpm</p></div></div>` : `<div class="pn-norm"><h4>Normal at this depth</h4><p>${normal(d ?? 0)}</p><ul><li><b>${s.air === null ? '--' : s.air + ' min'}</b>air before reserve</li><li><b>${d > .5 ? s.up + ' min' : '--'}</b>to go up slowly</li><li><b>${s.faster === null ? '--' : s.faster.toFixed(1) + '×'}</b>air use, against surface</li></ul></div>`}
<p class="pn-say">${esc(line)}</p><div class="pn-ans n${set.length}">${set.map(([k, n, c]) => `<button type="button" data-ans="${k}" class="${c || ''}">${n}</button>`).join('')}</div><p class="pn-foot">${clock(sim.time)} dive time. Stops: follow your dive computer.</p>`;
  }
  function paint() {
    if (dead || held) return; root.classList.toggle('talk', now < talkTo); root.dataset.state = on ? state() : 'off'; const h = view(); if (h !== html) { const at = document.activeElement, key = scr.contains(at) ? ['ans', 'audio', 'tell'].map((k) => k in at.dataset && `button[data-${k}${at.dataset[k] ? `="${at.dataset[k]}"` : ''}]`).find(Boolean) : null; html = h; scr.innerHTML = h; if (key) scr.querySelector(key)?.focus({ preventScroll: true }); }
    root.querySelectorAll('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === kind)); root.querySelectorAll('[data-order]').forEach((b) => b.setAttribute('aria-pressed', on && b.dataset.order === sim.order));
    const w = $('[data-heart]'); if (w) w.textContent = lost ? 'Plug in heart sensor' : 'Unplug heart sensor';
  }
  const plug = (x) => { lost = !x; for (const c of ['heart', 'motion']) x ? sim.lost.delete(c) : sim.lost.add(c); };
  const wake = () => { on = true; woke = now; plug(true); sim.max = K().max; sim.reset(); sim.kick = 0; said = {}; coachStop = null; queue = []; marks = []; beats = []; rest = high = five = 0; coach = null; mood = 'ready'; if (live) { sound.setSound(true); sound.setVoice(true); if (audio) sound.fx('wake'); } say('Good morning. I am with you. Is your buddy ready, and is your air on?'); };
  const order = (o) => { if (!on) wake(); if (o === 'down' && sim.depth < .4 && rest && v('heart') > rest + COACH.rise) return say(SAFETY.wait(R(v('heart'))), true); sim.order = o; if (o !== 'hold') queue = []; if (o === 'down') { mood = 'dive'; if (sim.depth < 1) say('Going down. Equalize early, and often.'); } if (o === 'up' && sim.depth > 1) say('Going up. Slowly, and keep breathing.'); paint(); };
  const ANS = {
    go: () => order('down'), notyet: () => say('No hurry. Tell me when you are both ready.'), ok: () => say('Good. I will stay quiet.'), clear: () => { mood = 'dive'; say('Good. Watch your buddy too. You may not notice it yourself.'); },
    ears: () => { sim.order = 'up'; const to = sim.depth - 1.5; coachStop = to; say(SAFETY.ears, true); }, strange: () => { mood = 'clear'; coach = null; sim.kick = 0; sim.order = 'up'; coachStop = null; said.narc = 1; queue = []; say(SAFETY.strange, true); },
    calm: () => { coach = null; sim.kick = 0; say('Good. Carry on when you are ready.'); }, help: () => { queue = []; say(SAFETY.help, true); },
  };
  let coachStop = null, deepAt = 0;
  root.addEventListener('pointerdown', () => { held = true; }, { signal: off.signal }); for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => setTimeout(() => { held = false; }, 60), { signal: off.signal }); // no redraw under a finger, so a tap is never lost
  root.addEventListener('click', (e) => { held = false; const b = e.target.closest('button,[data-tell]'); if (!b) return; const d = b.dataset;
    if ('wake' in d || 'again' in d) wake(); else if ('tell' in d) say(situation()); else if (d.ans) ANS[d.ans](); else if ('audio' in d) { audio = !audio; say(audio ? 'Sound on.' : 'Sound off. I will still speak up for your safety.', true); }
    else if (d.order) order(d.order); else if (d.kind) { kind = d.kind; wake(); } else if ('effort' in d) { if (!on) wake(); sim.kick = 3; } else if ('heart' in d) { if (!on) wake(); plug(lost); said.lost = 0; paint(); } }, { signal: off.signal });
  function companion(dt) {
    const h = v('heart'); if (h === null) { high = 0; if (coach) coach = null; if (now - woke > 3 && lost) once('lost', SAFETY.heartLost, true); return; }
    if (now - woke > 2) rest = rest ? Math.min(rest, h) : h; if (!rest) return;
    if (!coach) { high = h > rest + COACH.rise && sim.depth > .4 ? high + dt : 0; if (high > COACH.hold) { high = 0; queue = []; if (sim.order === 'down') sim.order = 'hold'; coach = { at: now, step: 0 }; say(SAFETY.heart(R(h), R(rest)), true); } return; }
    if (now < talkTo || now - spoke < 2) return; const c = now - coach.at;
    if (coach.step === 0) { coach.step = 1; coach.at = now; sim.kick = 0; return say(SAFETY.breathe, true); }
    if (coach.step === 1 && c > 9) { coach.step = 2; return say(SAFETY.air(t('tank')), true); }
    if (coach.step >= 2 && h < rest + COACH.settle) { coach = null; return say(`${R(h)} now, and steady. Carry on when you are ready.`); }
    if (coach.step === 2 && c > COACH.patience) { coach.step = 3; say(SAFETY.still, true); }
  }
  function watch(dt) {
    const d = sim.depth, f = Math.floor(d / 10) * 10; companion(dt);
    if (coachStop !== null && d <= coachStop) { sim.order = 'hold'; coachStop = null; }
    if (sim.order === 'down' && f > five) { five = f; once('m' + f, `${f} metres. All normal for this depth.`); }
    if (d >= K().planned - .05) { if (sim.order === 'down') sim.order = 'hold'; once('limit', SAFETY.limit, true); } if (sim.tank <= DIVE.reserve) once('reserve', SAFETY.reserve, true);
    if (sim.order === 'up' && sim.deepest > 10 && d <= DIVE.stopAt + .05 && sim.stop < DIVE.stopFor) once('stop', SAFETY.stop, true); if (sim.stop >= DIVE.stopFor) once('done', 'Three minutes. Check your dive computer, then go up.'); if (d <= 0 && sim.deepest > 3) once('top', 'Surface. Welcome back. Your dive is ready in the app.');
    if (coach || now < talkTo || now - spoke < 2.5) return;
    if (d < NARCOSIS_FROM) deepAt = now; const rising = rest && v('heart') > rest + COACH.settle && now - deepAt < 10; // one warning at a time, but never put off for long
    if (d >= NARCOSIS_FROM && !rising && !said.narc && !queue.length) { said.narc = 1; mood = 'clear'; return say(SAFETY.narcosis(R(d)), true); }
    if (queue.length) say(...queue.shift());
  }
  const frame = (ms) => { raf = 0; if (dead) return; const dt = Math.min(.25, (ms - last) / 1000 || 0); last = ms; now += dt; if (on) { sim.step(dt); watch(dt); } onStep?.(sim, dt, ms / 1000);
    const br = scr.querySelector('.pn-breath .pn-disc'); if (br && coach) { const c = (now - coach.at) % 10; br.style.transform = `scale(${c < 6 ? 1.12 - .45 * (.5 - .5 * Math.cos(c / 6 * Math.PI)) : .67 + .45 * (.5 - .5 * Math.cos((c - 6) / 4 * Math.PI))})`; }
    if (now - drawn > .2) { drawn = now; if (on) { if (!marks.length || sim.time - marks.at(-1)[0] >= 4) { marks.push([sim.time, sim.tank]); if (marks.length > 16) marks.shift(); } if (v('heart') !== null) { beats.push(v('heart')); if (beats.length > 110) beats.shift(); } } paint(); } if (!document.hidden) raf = requestAnimationFrame(frame); };
  const kick = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } sound.pause(document.hidden); }; document.addEventListener('visibilitychange', kick, { signal: off.signal }); paint(); kick();
  /* everything the goggles need to draw, once a frame */
  const read = () => { const s = sums({ depth: v('depth'), tank: v('tank'), rate: rate() }), set = ANSWERS[coach ? 'heart' : mood]; return { on, age: now - woke, depth: v('depth'), tank: v('tank'), heart: v('heart'), water: v('water'), heading: v('heading'), time: v('time'), order: sim.order, planned: K().planned, reserve: DIVE.reserve, air: s.air, state: state(), fast: !!(coach || rest && v('heart') > rest + COACH.rise), breath: coach ? (now - coach.at) % 10 : null, line, lineAge: now - spoke, talking: now < talkTo + 1.2, answers: coach || mood !== 'dive' ? set.map((x) => x[1]) : null }; };
  return { read, sim, order, wake, answer: (k) => { const s = ANSWERS[coach ? 'heart' : mood]; if (on && s[k]) ANS[s[k][0]](); }, live: (x) => { live = x; if (x) { sound.setSound(true); sound.setVoice(true); } }, effort: (x) => { sim.kick = x; }, set: (k) => { kind = k; }, get coaching() { return !!coach; }, dispose() { dead = true; off.abort(); cancelAnimationFrame(raf); sound.dispose(); root.innerHTML = ''; } };
}
