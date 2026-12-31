/* See it work: short played examples of the clip-on kit, the cap and sound, and what the goggles and the dive computer show.
   EX is plain data. Every step sets the scene, the readings, and one plain explanation. All readings are invented. */
import * as THREE from './three.module.min.js';
import { enrich, room } from './real.js';
import { buildDiver, ANCHOR, clamp, rim } from './models.js';
import { createMask } from './mask.js';
import { clock } from './sensors.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), MAX_UP = 9, RESERVE = 50;
const OK = 0, DO = 1, STOP = 2; // how loud a line is
/* s: studio shot. p: point of view in the water ('chase' third person, 'diver' through the goggles). r: readings to move to. a: [level, line]. say: spoken line. */
export const EX = [
  ['kit', 'Clip the kit on', [
    { h: 'Start with gear you own', t: 'An ordinary BCD, tank, pressure gauge and mask. Nothing on them is opened, cut or replaced.', f: 'Inflating, dumping air and dropping weights stay in your hands. REMORA connects to none of them.', s: { put: [], see: 'all' } },
    { h: 'Harness over the BCD', t: 'Webbing goes over the shoulder and chest straps. Four gold clips close around the straps you already have.', f: 'It gives every sensor a fixed place to sit. It carries sensors only, never weight or lift.', s: { put: ['harness'], see: 'harness' } },
    { h: 'Depth sensor', t: 'The pod clips to the left shoulder strap. Its jaw swings shut around the webbing.', f: 'Water pushes on a sealed membrane. The pod turns that push into depth, and into the speed you go up or down.', s: { put: ['pressure'], see: 'pressure' } },
    { h: 'Heart and breathing band', t: 'A soft band closes around the chest, under the harness.', f: 'Pads feel your heartbeat. The band stretches with each breath, which gives your breathing rate.', s: { put: ['heart'], see: 'heart' } },
    { h: 'Reader on your own gauge', t: 'A clear ring snaps over the pressure gauge that already hangs from your tank.', f: 'A tiny camera reads the needle and sends the number to your goggles. If it cannot see the needle, it shows no number.', s: { put: ['reader'], see: 'reader' } },
    { h: 'Temperature probes', t: 'One probe closes around the wrist. Another sits at the side of the suit.', f: 'One reads the water and one reads near the skin, so the display can show when you are cooling down.', s: { put: ['temperature'], see: 'temperature' } },
    { h: 'The remote', t: 'Five large buttons clip to the right shoulder strap, where a gloved hand finds them without looking.', f: 'Up, down, back, select, and one button that switches the display off and on.', s: { put: ['controller'], see: 'controller' } },
    { h: 'The pod', t: 'The processor and battery clip to the waist, behind the hip.', f: 'It joins all the readings and runs the assistant with no internet. It is the one part you charge.', s: { put: ['processor'], see: 'processor' } },
    { h: 'Plug in the goggles', t: 'One cable runs from the shoulder socket to the mask and pushes in.', f: 'It carries power, picture and sound. If it snags, it pulls apart, and the mask is still an ordinary mask.', s: { put: ['port', 'cable', 'mask', 'camera'], see: 'port' } },
    { h: 'Dive computer on the wrist', t: 'The watch straps on over the glove.', f: 'It shows the same readings as the goggles. It is planned with its own sensor and battery, so it would carry on if the goggles go dark.', s: { put: ['watch'], see: 'watch' } },
    { h: 'Everything wakes up', t: 'The lights come on one after another as each part reports in.', f: 'A part that stays silent shows as missing. REMORA never fills the gap with a guess.', s: { put: ['audio'], see: 'all', lit: 1 }, say: 'Good morning. All sensors are connected.' },
  ]],
  ['audio', 'Cap and sound', [
    { h: 'Two pads behind the ears', t: 'Sealed sound pads rest on the bone behind each ear, on a thin band.', f: 'Sound travels through the bone, so your ear canals stay open and you can still equalize. Sealed earplugs would stop that.', s: { put: 'audio', see: 'ear', cap: 0 } },
    { h: 'The protective cap goes over', t: 'A soft waterproof cap pulls down over the pads. The mask strap goes on top of it.', f: 'It holds the pads still and shields them from knocks, sun and salt. Small vents by the ears let water in and air out.', s: { put: 'audio', see: 'head', cap: 1 } },
    { h: 'The assistant talks to you', t: 'Short sentences, spoken in your ear. The same words show in the goggles.', f: 'The pod sends the voice up the goggles cable to the pads.', s: { put: 'audio', see: 'ear', cap: 2, wave: '#62ecff' }, a: [OK, 'You are at 12 metres. Air is 140 bar.'], say: 'You are at 12 metres. Air is 140 bar.' },
    { h: 'A soft tone to equalize', t: 'Two gentle rising notes. You learn it on the first dive and need no words.', f: 'The depth sensor triggers it as pressure builds on the way down.', s: { put: 'audio', see: 'ear', cap: 2, wave: '#ffd993' }, a: [DO, 'Equalize now'], fx: 'equalize' },
    { h: 'A sharp alarm for danger', t: 'Three hard beeps, then the one thing to do.', f: 'Danger sounds cut in front of everything else that is playing.', s: { put: 'audio', see: 'ear', cap: 2, wave: '#ff8a6e' }, a: [STOP, 'Slow down. You are rising too fast.'], fx: 'warn', say: 'Slow down. You are rising too fast.' },
  ]],
  ['dash', 'The dashboard', [
    { h: 'Same numbers, two places', t: 'The goggles put the readings at the edge of your view. The dive computer shows the same ones on your wrist.', f: 'If the two ever disagree, trust your certified dive computer and your own gauge.', p: 'chase', o: 2.5, r: { d: 12, air: 140, t: 780, br: 14, w: 24, v: 0 }, a: [OK, 'All readings normal'] },
    { h: 'Depth and air come first', t: 'They are the largest, because you check them most.', f: 'Depth comes from the clip-on sensor. Air comes from the reader on your gauge.', p: 'diver', hi: ['d', 'air'], r: { d: 12.4, air: 138, t: 800, br: 14, w: 24, v: 0 }, a: [OK, 'Air is above your reserve'] },
    { h: 'Breathing, time and water', t: 'Breaths a minute, dive time and water temperature sit underneath.', f: 'Breathing comes from the chest band. The goggles show the number and do not diagnose.', p: 'diver', hi: ['br', 't', 'w'], r: { d: 12.4, air: 136, t: 830, br: 15, w: 23, v: 0 }, a: [OK, 'Breathing is steady'] },
    { h: 'The speed bar', t: 'The bar at the side fills as you go up and turns red above 9 metres a minute.', f: 'It is worked out from how fast the depth changes.', p: 'chase', o: 1.7, up: 1, hi: ['v'], r: { d: 9, air: 130, t: 900, br: 14, w: 25, v: 7 }, a: [OK, 'Going up at a safe speed'] },
    { h: 'Freediving strips it back', t: 'Depth, breath-hold time and heart rate. There is no tank, so there is no air reading.', f: 'You choose the mode on the wrist before the dive.', p: 'diver', free: 1, r: { d: 8, air: 0, t: 42, br: 0, w: 25, v: 0, hr: 58 }, a: [DO, 'Turn at 1:00'] },
  ]],
  ['eq', 'When to equalize', [
    { h: 'Start at the surface', t: 'Pressure changes fastest in the first few metres. The reminder comes before you feel anything.', f: 'The depth sensor feels pressure rising and lights the ring.', p: 'chase', o: 1.9, dn: 1, r: { d: 1.4, air: 198, t: 40, br: 14, w: 27, v: 0 }, from: .5, a: [DO, 'Equalize now, gently'], fx: 'equalize', ring: 1 },
    { h: 'Again, about every metre', t: 'The ring fills as pressure builds. When it is full, it glows and you hear the soft tone.', f: 'Pinch the nose pocket and blow gently, or swallow. The ring then starts again.', p: 'diver', dn: 1, from: 1.4, r: { d: 6.5, air: 192, t: 95, br: 14, w: 26, v: 0 }, slow: 1, a: [DO, 'Equalize now, gently'], ring: 1, pic: 1 },
    { h: 'If an ear will not clear', t: 'Stop going down. Rise about a metre until it eases, then try again. Never force it.', f: 'REMORA cannot feel your ears. Press Select to tell it, and it guides you back up a little.', p: 'chase', o: 1.6, up: 1, from: 6.5, r: { d: 5.4, air: 190, t: 130, br: 15, w: 26, v: 2 }, a: [STOP, 'Stop. Rise a little. Try again.'], say: 'Stop. Rise a little, then try again gently.' },
    { h: 'On the way up', t: 'Air in your ears and lungs grows as you rise. Keep breathing and do not pinch and blow.', f: 'The equalize ring stays off, and the speed bar takes over.', p: 'chase', o: 2.2, up: 1, from: 12, r: { d: 7, air: 120, t: 1500, br: 13, w: 25, v: 6 }, a: [OK, 'Keep breathing. Rise slowly.'] },
  ]],
  ['fish', 'Name that fish', [
    { h: 'Look, and brackets lock on', t: 'Hold a fish in the middle of your view and corner marks close around it.', f: 'The camera on the mask sends the picture to the pod. It works with no signal.', p: 'diver', at: 'tang', r: { d: 14, air: 128, t: 960, br: 13, w: 24, v: 0 }, lock: 'Looking', fx: 'scan', a: [OK, 'Looking…'] },
    { h: 'Name, how sure, one fact', t: 'The card shows the common name, the Latin name and how sure it is.', f: 'The picture is compared with a fish library kept on the pod.', p: 'diver', at: 'tang', r: { d: 14, air: 127, t: 975, br: 13, w: 24, v: 0 }, card: ['Blue tang', 'Paracanthurus hepatus', 93, 'Hides in branching coral when alarmed. Sharp spines beside the tail.'], fx: 'found', say: 'Blue tang. Ninety three percent sure.', a: [OK, 'Blue tang'] },
    { h: 'It works for small fish too', t: 'A clownfish at home in its anemone.', f: 'Save it with one press, and it joins your dive log with the depth and the time.', p: 'diver', at: 'clown', r: { d: 14.6, air: 122, t: 1080, br: 13, w: 24, v: 0 }, card: ['Clownfish', 'Amphiprion ocellaris', 96, 'Lives among anemone tentacles. The anemone can sting bare skin.'], fx: 'found', a: [OK, 'Clownfish'] },
    { h: 'When it is not sure, it says so', t: 'Below 60 percent it gives no name.', f: 'A wrong name could lead you to touch something harmful, so “not sure” is the safer answer.', p: 'diver', at: 'school', r: { d: 11, air: 116, t: 1200, br: 13, w: 25, v: 0 }, card: ['Not sure', 'Small schooling fish', 41, 'Too far and too small to name. Swim closer or save the picture.'], a: [OK, 'No name given'] },
  ]],
  ['risk', 'Spot a risk', [
    { h: 'Stinging animal ahead', t: 'A lionfish gets red brackets and a red card. Keep your distance and do not touch.', f: 'Animals marked as dangerous in the library raise a warning as well as a name.', p: 'diver', at: 'lion', red: 1, r: { d: 15, air: 112, t: 1300, br: 14, w: 24, v: 0 }, card: ['Lionfish', 'Pterois volitans', 94, 'Venomous spines. Do not touch.'], fx: 'warn', say: 'Lionfish ahead. Venomous spines. Do not touch.', a: [STOP, 'Venomous spines. Keep away.'] },
    { h: 'Rising too fast', t: 'The speed bar turns red, the alarm sounds, and the line says what to do.', f: 'The warning starts above 9 metres a minute and stops when you slow down.', p: 'chase', o: 1.6, up: 1, from: 13, r: { d: 6, air: 98, t: 1500, br: 19, w: 25, v: 15 }, fx: 'warn', say: 'Slow down. You are rising too fast.', a: [STOP, 'Slow down. Keep breathing.'] },
    { h: 'Air at your reserve', t: 'At 50 bar the air number turns red. Signal your buddy and start your ascent.', f: 'You set the reserve before the dive. Your own gauge stays the real instrument.', p: 'diver', r: { d: 10, air: 50, t: 2100, br: 16, w: 24, v: 0 }, hi: ['air'], fx: 'warn', say: 'Air is at your reserve. Tell your buddy and go up.', a: [STOP, 'Air at reserve. Go up now.'] },
    { h: 'Breathing too fast', t: 'Stop, hold on to something steady and breathe with the light.', f: 'The chest band counts breaths. A fast rate uses air sooner and can be an early sign of stress.', p: 'chase', o: 2.7, r: { d: 12, air: 104, t: 1420, br: 27, w: 24, v: 0 }, hi: ['br'], a: [DO, 'Stop. Slow breath out.'], say: 'Your breathing is fast. Stop, and take a long breath out.' },
    { h: 'Buddy drifting away', t: 'An arrow shows which way your buddy is and how far.', f: 'A small sound link between the two pods measures the distance. Look for your buddy with your own eyes too.', p: 'chase', o: 2.9, buddy: 1, r: { d: 12, air: 118, t: 1250, br: 14, w: 24, v: 0 }, a: [DO, 'Buddy 14 m, to your left'], fx: 'note' },
  ]],
  ['note', 'Safety notes', [
    { h: 'Before every dive', t: 'The goggles open with one notice, and you press Select to accept it.', f: 'It appears every time, so a borrowed kit is never a surprise.', p: 'chase', o: 2.4, from: .5, r: { d: .5, air: 200, t: 0, br: 13, w: 27, v: 0 }, panel: ['Before you dive', 'REMORA is an assistant. Your training, your buddy, your dive computer and your own gauge come first.', 'Select to accept'] },
    { h: 'When a reading is lost', t: 'The number disappears and the line tells you where to look instead.', f: 'After three seconds with no signal, the old number is removed. It is never left on screen.', p: 'diver', lost: 'air', r: { d: 13, air: 0, t: 1100, br: 14, w: 24, v: 0 }, a: [DO, 'No air reading. Look at your own gauge.'], fx: 'note', say: 'I cannot read your air. Look at your own gauge.' },
    { h: 'It never acts as your doctor', t: 'It shows a heart rate. It does not tell you what the number means.', f: 'If you feel unwell, signal your buddy and end the dive, whatever the display says.', p: 'diver', free: 0, hr: 1, r: { d: 13, air: 121, t: 1160, br: 15, w: 24, v: 0, hr: 104 }, panel: ['Heart rate 104', 'A reading, not a diagnosis. If you feel unwell, end the dive.', ''], a: [OK, 'Reading only'] },
  ]],
  ['off', 'Turn it off', [
    { h: 'Display on', t: 'Readings sit at the edge. The middle of your view stays clear.', f: 'Try it yourself with the round button on the picture.', p: 'diver', r: { d: 12, air: 134, t: 900, br: 14, w: 24, v: 0 }, a: [OK, 'All readings normal'] },
    { h: 'One press, and it is gone', t: 'Everything leaves the glass. You see only the water.', f: 'The button is on the shoulder remote and has its own shape, so you can find it in a glove.', p: 'diver', off: 1, r: { d: 12, air: 133, t: 915, br: 14, w: 24, v: 0 }, fx: 'dismiss', press: 1 },
    { h: 'Your wrist carries on', t: 'The dive computer keeps showing every number.', f: 'Switching the display off changes nothing about your BCD, tank or gauge.', p: 'chase', o: 2.4, off: 1, r: { d: 12, air: 131, t: 940, br: 14, w: 24, v: 0 } },
    { h: 'Press again to bring it back', t: 'It returns with the readings as they are now.', f: 'It stays off until you ask for it.', p: 'diver', r: { d: 12, air: 130, t: 955, br: 14, w: 24, v: 0 }, fx: 'wake', press: 1, a: [OK, 'Display on'] },
  ]],
];
export const WORKS = `<section class="rd-w wk" id="rd-works"><h2>See how it works</h2><p>Pick an example and it plays by itself. The kit clips on, the diver swims, and you see what the goggles and the dive computer would show.</p>
 <div class="wk-t" role="group" aria-label="Choose an example">${EX.map((e, i) => `<button type="button" data-ex="${i}" aria-pressed="${!i}">${e[1]}</button>`).join('')}</div>
 <div class="wk-s" data-see="studio"><canvas class="wk-sea" aria-label="A diver in the water. Drag to look from another side."></canvas><canvas class="wk-stu" aria-label="The diver’s gear in 3D. Drag to turn it."></canvas><canvas class="wk-mask" aria-hidden="true"></canvas>
  <i class="wk-pin" aria-hidden="true"></i><div class="wk-lock" aria-hidden="true"><i></i></div>
  <div class="wk-v" role="group" aria-label="Point of view"><button type="button" data-pov="chase">Watch the diver</button><button type="button" data-pov="diver">Goggles view</button></div>
  <div class="wk-h" aria-hidden="true"></div><div class="wk-sub" aria-hidden="true"></div>
  <figure class="wk-w" aria-hidden="true"><i></i><div></div><figcaption>Dive computer</figcaption></figure>
  <button type="button" class="wk-o" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v9M6.5 6.5a8 8 0 1 0 11 0"/></svg><span>Display off</span></button></div>
 <div class="wk-b"><ol class="wk-l"></ol><div class="wk-x" aria-live="polite"></div></div>
 <div class="wk-c"><button type="button" class="gold" data-wk="play">Pause</button><button type="button" data-wk="next">Next</button><button type="button" role="switch" aria-checked="false" data-wk="snd">Sound and voice</button><span class="rd-fine">Design concept with invented readings. No hardware has been built yet.</span></div></section>`;

export function createWorks(root, { calm, sound }) {
  const $ = (s) => root.querySelector(s), box = $('.wk-s'), H = $('.wk-h'), W = $('.wk-w>div'), sub = $('.wk-sub'), pin = $('.wk-pin'), lock = $('.wk-lock');
  let ex = 0, st = 0, S, on = 0, play = !calm, pov = null, hud = true, dead = false, seen = false, raf = 0, last = 0, now = 0, sea = null, busy = false, turn = 0, drag = null, stu = null, mask = null, ringAt = 0, snd = false, spun = 0;
  const R = { d: 12, air: 140, t: 780, br: 14, w: 24, v: 0, hr: 72 }, G = { ...R };
  const cur = () => EX[ex][2][st], LEN = 7.5; let opened = false; S = cur();
  /* ---------- the readings: one source, drawn twice ---------- */
  const cell = (k, n, v, u, c = '') => `<div class="${c}${S.hi?.includes(k) ? ' hi' : ''}"><span>${n}</span><b>${v}<small>${u}</small></b></div>`;
  function face(wrist) {
    const fast = R.v > MAX_UP, low = R.air <= RESERVE + .5 && S.lost !== 'air', a = S.a, air = S.lost === 'air' ? cell('air', 'Air', '--', '', 'red') : cell('air', 'Air', Math.round(R.air), 'bar', low ? 'red' : '');
    const top = `<div class="wk-m">${cell('d', 'Depth', R.d.toFixed(1), 'm')}${S.free ? cell('t', 'Breath-hold', clock(R.t), '') : air}</div>`;
    const row = `<div class="wk-r">${S.free ? cell('hr', 'Heart', Math.round(R.hr), 'bpm') + cell('w', 'Water', Math.round(R.w), '°C') : cell('t', 'Time', clock(R.t), '') + cell('br', 'Breaths', Math.round(R.br), '/min', R.br > 22 ? 'red' : '') + cell('w', 'Water', Math.round(R.w), '°C')}</div>`;
    const bar = `<i class="wk-u${fast ? ' red' : ''}${S.hi?.includes('v') ? ' hi' : ''}"><u style="height:${clamp(R.v / 18) * 100}%"></u></i>`;
    const k = (R.d * 1.0) % 1, full = k < .3 || k > .85, ring = S.ring ? `<div class="wk-e${full ? ' go' : ''}"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25"/><circle class="f" cx="30" cy="30" r="25" pathLength="100" stroke-dasharray="${full ? 100 : (k / .85 * 100).toFixed(0)} 100"/></svg><span>${full ? 'Equalize' : 'Pressure rising'}<small>${(1.013 + R.d * .1005).toFixed(2)} bar around you</small></span></div>` : '';
    const line = a ? `<p class="l${a[0]}">${S.ring && !full ? 'Going down' : a[1]}</p>` : '', card = S.card ? `<div class="wk-k${S.red ? ' red' : ''}"><b>${S.card[0]}</b><em>${S.card[1]}</em><span>${S.card[2]}% sure</span>${wrist ? '' : `<p>${S.card[3]}</p>`}</div>` : '';
    const panel = S.panel ? `<div class="wk-n"><b>${S.panel[0]}</b><p>${S.panel[1]}</p>${S.panel[2] ? `<em>${S.panel[2]}</em>` : ''}</div>` : '';
    return wrist ? bar + top + row + (S.card ? `<p class="l${S.red ? 2 : 0}">${S.card[0]}</p>` : line) : bar + top + row + ring + card + panel + (S.card ? '' : line);
  }
  const put = (e, h) => { if (e._h !== h) e.innerHTML = e._h = h; };
  /* ---------- the words ---------- */
  function words() {
    root.querySelectorAll('[data-ex]').forEach((b, i) => b.setAttribute('aria-pressed', i === ex)); $('.wk-l').innerHTML = EX[ex][2].map((s, i) => `<li><button type="button" data-st="${i}" ${i === st ? 'aria-current="step"' : ''}>${s.h}<i></i></button></li>`).join('');
    $('.wk-x').innerHTML = `<h3>${S.h}</h3><p>${S.t}</p><p class="wk-f"><b>How it functions</b>${S.f}</p>${S.pic ? '<img src="img/dive-equalize.webp" alt="Example picture: a diver pinches the nose pocket of the mask" width="600" height="400">' : ''}`;
    const c = $('.wk-l [aria-current]'), l = $('.wk-l'); l.scrollTo({ left: c.offsetLeft - 20, top: c.offsetTop - l.clientHeight / 2 + 20, behavior: calm ? 'auto' : 'smooth' });
  }
  const pads = () => { $('[data-wk=play]').textContent = play ? 'Pause' : 'Play'; const p = pov || S.p; root.querySelectorAll('[data-pov]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pov === p)); $('.wk-o').setAttribute('aria-pressed', hud); $('.wk-o span').textContent = hud ? 'Display off' : 'Display on'; box.dataset.see = S.s ? 'studio' : p; box.classList.toggle('dark', !hud); };
  function go(e, i, keep) {
    if (e !== ex) pov = null; ex = (e + EX.length) % EX.length; st = i; S = cur(); opened = true; on = 0; turn = 0; ringAt = 0; hud = !S.off; if (!keep) pov = null; const b = $('.wk-o'); b.classList.toggle('hit', !!S.press); if (S.press) setTimeout(() => b.classList.remove('hit'), 700);
    if (S.r) { Object.assign(G, { hr: 72 }, S.r); if (S.from !== undefined || Math.abs(R.d - G.d) > 5 || S.free || !EX[ex][2][st - 1]) { Object.assign(R, G); if (S.from !== undefined) R.d = S.from; } }
    if (S.r) R.t = G.t; words(); pads(); if (S.s) { stu ||= studio(); stu?.set(S.s); } else { water(); place(); } if (snd) { if (S.fx) sound.fx(S.fx); if (S.say) setTimeout(() => !dead && S.say && sound.say(S.say), S.fx === 'warn' ? 800 : 350); }
    put(sub, S.s && S.a ? `<p class="l${S.a[0]}">${S.a[1]}</p>` : ''); kick();
  }
  const step = (n) => { const l = EX[ex][2]; st + n < l.length ? go(ex, st + n) : go((ex + 1) % EX.length, 0); };
  /* ---------- in the water ---------- */
  async function water() { if (sea || busy) return; busy = true; try { const { createSea } = await import('./sea.js'); if (dead) return; sea = createSea($('.wk-sea'), { calm }); sea.st.solo = true; sea.kit('scuba'); mask = createMask($('.wk-mask'), { calm }); place(); } catch (e) { console.warn('3D view unavailable', e); box.classList.add('flat'); } busy = false; }
  const SPOT = { tang: [0, .05, 1.5], clown: [0, .1, 1.05], lion: [0, .1, 1.45], school: [0, 0, 4.4] };
  function place() {
    if (!sea || S.s) return; const q = sea.st; q.solo = !S.buddy; q.order = S.dn ? 'down' : S.up ? 'up' : 'hold'; q.kick = 0; q.yaw = 0; q.pitch = S.dn ? -.35 : S.up ? .16 : -.12; q.glow = 0;
    if (S.at) { const l = sea.life.find((x) => x.key === S.at); if (S.at === 'clown') for (const c of sea.life) if (c.key === 'clown' && !c.up) { c.up = 1; c.loop[4] += .8; } q.key = l; q.glow = 13; } else { q.key = null; q.pos.x = 0; q.pos.z = 1; }
  }
  function swim(t, dt) {
    if (!sea) return; const q = sea.st, p = pov || S.p; q.view = p; q.orb = (S.o || 2.3) + turn + (calm ? 0 : Math.sin(now * .16) * .22); q.dist = S.at ? 2.3 : 2.45; q.lift = S.at ? .7 : .45; q.side = box.clientWidth > 760 ? .05 : 0; q.drop = box.clientWidth > 760 ? 0 : -.42;
    if (q.key) { const [dx, dy, dz] = SPOT[S.at], l = q.key.pos; q.pos.x = l.x + dx; q.pos.z = l.z + dz; q.depth = -(l.y + dy); q.pitch = Math.atan2(-dy, dz) + (box.clientWidth > 760 ? 0 : .2); q.yaw = p === 'diver' ? turn * .5 + (box.clientWidth > 760 ? .2 : 0) : 0; } else { q.depth = Math.max(p === 'chase' ? 1.15 : .8, R.d); q.kick = p === 'diver' ? .12 : 0; q.yaw = p === 'diver' ? turn * .5 : 0; }
    q.out = Math.sin(now * (R.br > 22 ? 2.8 : 1.3)) > .2; q.masked = p === 'diver'; sea.frame(t + 40, dt); if (p === 'diver') mask?.draw(dt, q.out && !S.free, 'scuba');
    const l = q.key && (S.lock || S.card) && hud && sea.project(q.key.pos); lock.hidden = !l; if (l) { const s = { tang: 190, clown: 170, lion: 210, school: 230 }[S.at] * (p === 'chase' ? .55 : 1) * Math.min(1, box.clientWidth / 700); lock.style.cssText = `left:${l.x * 100}%;top:${l.y * 100}%;width:${s}px;height:${s * .78}px`; lock.className = `wk-lock${S.lock ? ' scan' : ''}${S.red ? ' red' : ''}`; }
  }
  /* ---------- the studio: gear, clips and cap ---------- */
  function studio() {
    let R3; const cv = $('.wk-stu'); try { R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { box.classList.add('flat'); return null; }
    R3.toneMapping = THREE.ACESFilmicToneMapping; R3.toneMappingExposure = 1.3; const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .02, 20), d = buildDiver({ glow: .28 }), U = d.userData; U.kit('scuba'); sc.add(d); sc.environment = room(R3); sc.environmentIntensity = .6; enrich(d, { s: .1 }); sc.add(new THREE.HemisphereLight('#d8f4fb', '#142a35', 1.2)); for (const [c, i, ...p] of [['#fff3df', 3.6, 2, 3.4, 4], ['#59dcee', 2.6, -4, 1.6, -3], ['#b4d8ff', 2, 3, 1, -4]]) { const l = new THREE.DirectionalLight(c, i); l.position.set(...p); sc.add(l); }
    const DIR = { harness: [.1, .1, 1], pressure: [.5, .1, 1], heart: [-.15, -.1, 1], reader: [.35, -.15, 1], temperature: [.7, -.1, .8], controller: [-.45, .1, 1], processor: [-.7, .1, -1], port: [-.8, .5, .6], cable: [-.8, .3, .4], mask: [0, .1, 1], camera: [0, .1, 1], watch: [-.7, .1, .9], audio: [1, .1, -.2] };
    const P = {}; for (const [k, o] of Object.entries(U.parts)) P[k] = { o, base: o.position.clone(), dir: V(...DIR[k]).normalize(), at: 0, want: 0 };
    /* ordinary mask stays; the display camera and cable are ours */
    P.mask.fixed = true;
    /* spring jaws: open while the part flies in, then swing shut around the strap */
    const gold = rim({ color: '#e0b566', roughness: .26, metalness: .85 }, '#ffe2a8', .5), dark = rim({ color: '#0b1014', roughness: .6 }, '#4fe3f2', .3), jaws = []; const jaw = (key, x, y, z, w, h, side, ry = 0) => { const g = new THREE.Group(), hinge = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; const b = (sx, sy, sz, m, px, py, pz, into) => { const q = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); q.position.set(px, py, pz); into.add(q); return q; }; const pinM = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0042, h * 1.12, 12), dark); pinM.position.x = side * w / 2; g.add(pinM); hinge.position.x = side * w / 2; b(w, h, .004, gold, -side * w / 2, 0, -.009, hinge); b(.004, h, .012, gold, -side * w, 0, -.004, hinge); b(w * .5, h * .16, .003, dark, -side * w * .5, h * .2, -.012, hinge); b(w * .5, h * .16, .003, dark, -side * w * .5, -h * .2, -.012, hinge); g.add(hinge); P[key].o.add(g); const jo = { key, hinge, side, open: 1 }; jaws.push(jo); };
    jaw('controller', -.118, 1.325, .152, .084, .06, -1); jaw('pressure', .122, 1.36, .137, .056, .04, 1); for (const [x, y, z, s] of [[-.12, 1.375, .15, -1], [.13, 1.13, .162, 1], [.118, 1.372, .147, 1]]) jaw('harness', x, y, z, .046, .026, s); jaw('reader', .15, 1.108, .186, .034, .02, 1);
    { const base = P.processor.o; const g = new THREE.Group(); g.position.z = .03; base.add(g); const h = new THREE.Group(); h.position.x = -.05; const q = new THREE.Mesh(new THREE.BoxGeometry(.09, .05, .004), gold); q.position.x = .045; h.add(q); g.add(h); jaws.push({ key: 'processor', hinge: h, side: -1, open: 1 }); }
    /* sound pads on a band, and the cap that goes over them */
    const head = V(0, 1.665, .005), ph = new THREE.Group(); d.add(ph); const glow = new THREE.MeshBasicMaterial({ color: '#62ecff' }); for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.CapsuleGeometry(.016, .02, 6, 16).scale(.55, 1, 1), gold); p.position.set(s * .097, 1.648, -.028); p.rotation.x = -.25; ph.add(p); const l = new THREE.Mesh(new THREE.TorusGeometry(.0095, .002, 8, 24).rotateY(Math.PI / 2), glow); l.position.set(s * .107, 1.65, -.03); ph.add(l); } ph.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.097, 1.655, -.03], [.088, 1.69, -.07], [.05, 1.7, -.107], [0, 1.702, -.118], [-.05, 1.7, -.107], [-.088, 1.69, -.07], [-.097, 1.655, -.03]].map((p) => V(...p))), 50, .0042, 10), dark));
    const capG = new THREE.SphereGeometry(1, 64, 40); { const p = capG.attributes.position, ix = capG.index.array, keep = []; const low = (x, y, z) => z > .3 ? y < .55 - (1 - z) * .55 : y < -.62 + Math.max(0, z) * .9; const drop = []; for (let i = 0; i < p.count; i++) drop.push(low(p.getX(i), p.getY(i), p.getZ(i))); for (let i = 0; i < ix.length; i += 3) if (!drop[ix[i]] && !drop[ix[i + 1]] && !drop[ix[i + 2]]) keep.push(ix[i], ix[i + 1], ix[i + 2]); capG.setIndex(keep); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = Math.exp(-(((y + .12) / .3) ** 2 + ((z + .28) / .3) ** 2)); p.setXYZ(i, x * (.103 + e * .014), y * .133, z * .121); } capG.computeVertexNormals(); }
    const capM = rim({ color: '#a5260a', roughness: .75, side: THREE.DoubleSide, transparent: true }, '#ff9a6a', .18), cap = new THREE.Group(), shell = new THREE.Mesh(capG, capM); cap.add(shell); const trim = new THREE.MeshStandardMaterial({ color: '#d9b477', roughness: .4, metalness: .4, transparent: true }); for (const a of [0]) { const seam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => { const u = 1.0 + i / 23 * 2.75; return V(a, Math.sin(u) * .1345, Math.cos(u) * .1225); })), 60, .002, 8), trim); cap.add(seam); }
    const vents = []; for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const v = new THREE.Mesh(new THREE.CapsuleGeometry(.0022, .012, 4, 10).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#04151b', transparent: true })); v.position.set(s * .1165, -.012 - i * .009, -.036); cap.add(v); vents.push(v); } cap.position.copy(head); d.add(cap); U.parts.audio.visible = false;
    const waves = []; for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 8, 48).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#62ecff', transparent: true, depthWrite: false, depthTest: false })); m.userData = { s, i }; m.renderOrder = 5; d.add(m); waves.push(m); }
    const hit = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 8, 56), new THREE.MeshBasicMaterial({ color: '#ffe2a8', transparent: true, depthTest: false, depthWrite: false })); hit.visible = false; hit.renderOrder = 6; sc.add(hit);
    const SHOT = { all: [[0, 1.16, 0], [.55, .12, 1], 2.15], harness: [[0, 1.27, .1], [.25, .15, 1], .98], ear: [[.03, 1.655, -.01], [1, .16, .42], .82], head: [[0, 1.66, 0], [.75, .22, .85], .98] }; let A = { put: [] }, clock0 = 0, capY = .3, capO = 0, ct = V(0, 1.16, 0), cp = V(1.5, 1.4, 2.4), first = true, W3 = 0, H3 = 0, clicked = true, main = null; const tmp = V(0, 0, 0);
    const order = ['harness', 'pressure', 'heart', 'reader', 'temperature', 'controller', 'processor', 'port', 'cable', 'mask', 'camera', 'watch', 'audio'];
    return {
      set(s) { A = s; clock0 = now; const aud = s.put === 'audio', upto = aud ? [] : (() => { const l = EX[0][2].slice(0, st + 1).flatMap((x) => x.s.put); return l; })(); for (const k of order) { const q = P[k]; q.want = aud ? +(k === 'mask') : +(upto.includes(k) || k === 'mask'); q.new = !aud && s.put.includes(k) && k !== 'mask'; q.at = q.new ? 0 : q.want; } main = aud ? null : s.put.find((k) => k !== 'mask' && ANCHOR[k]) || null; clicked = !main; ph.visible = aud || st === EX[0][2].length - 1; if (!aud) capY = .3; if (aud && s.cap === 0) capY = .34; if (s.cap === 2) capY = 0; },
      frame(t, dt) {
        const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (w !== W3 || h !== H3) { W3 = w; H3 = h; R3.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R3.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
        const e = now - clock0, aud = A.put === 'audio'; let land = calm ? 1 : clamp((e - .5) / 1.3); land = 1 - (1 - land) ** 3; const shut = calm ? 1 : clamp((e - 1.75) / .22);
        for (const k of order) { const q = P[k], v = q.new ? land : q.want; q.o.visible = v > 0 && !(k === 'audio') && !(q.new && e < .1); q.o.position.copy(q.base).addScaledVector(q.dir, (1 - v) * .42); if (q.new) q.o.position.y += Math.sin((1 - v) * 3) * .02; }
        for (const j of jaws) { const q = P[j.key], o = q.new ? 1 - shut : 0; j.hinge.rotation.y = j.side * o * 1.9; }
        if (!clicked && shut >= 1) { clicked = true; if (snd) sound.fx('link'); spun = now; }
        const lit = A.lit && !calm ? .35 + .65 * clamp((e - .6) / 2) * (.85 + .15 * Math.sin(now * 5)) : .75; U.light.color.set('#62ecff').multiplyScalar(lit);
        // cap
        const wantCap = aud && A.cap ? 0 : .34, wc = aud && A.cap === 2 ? .3 : 1; capY += (wantCap - capY) * Math.min(1, dt * (calm ? 60 : 1.9)); capO += ((aud && (A.cap || 0) > 0 ? wc : 0) - capO) * Math.min(1, dt * 4); cap.visible = aud && capO > .02; cap.position.set(0, head.y + capY, head.z - capY * .1); cap.rotation.x = -capY * .7; capM.opacity = capO; trim.opacity = Math.min(1, capO * 1.6); for (const v of vents) v.material.opacity = capO; capM.depthWrite = capO > .8;
        for (const m of waves) { const u = ((now * .7 + m.userData.i / 4) % 1); m.visible = aud && !!A.wave; m.material.color.set(A.wave || '#fff'); m.position.set(m.userData.s * (.115 + u * .1), 1.65, -.03); m.scale.setScalar(.018 + u * .062); m.material.opacity = (1 - u) * .9; }
        // camera
        let [c, n, dist] = SHOT[A.see] || [ANCHOR[A.see], DIR[A.see], .74]; const n2 = V(...n); if (!SHOT[A.see]) { n2.x += A.see === 'processor' ? -.15 : (c[0] < 0 ? -.35 : .35); n2.y += .18; } n2.normalize().applyAxisAngle(V(0, 1, 0), turn + (calm ? 0 : Math.sin(now * .3) * .1)); const wide = Math.max(1, .95 / cam.aspect), k = first ? 1 : Math.min(1, dt * 3.2), target = V(...c); cp.lerp(target.clone().addScaledVector(n2, dist * wide * 1.25), k); ct.lerp(target, k); first = false; cam.position.copy(cp); cam.lookAt(ct); if (cam.aspect > 1.2 && box.clientWidth > 760) cam.translateX(-dist * .02);
        const pu = now - spun; hit.visible = !!main && clicked && pu < .8 && spun > clock0; if (hit.visible) { hit.position.set(...ANCHOR[main]); hit.quaternion.copy(cam.quaternion); hit.scale.setScalar(.03 + pu * .1); hit.material.opacity = 1 - pu / .8; }
        R3.render(sc, cam); pin.hidden = !main || !clicked; if (main) { tmp.set(...ANCHOR[main]).project(cam); pin.style.transform = `translate(${(tmp.x / 2 + .5) * W3}px,${(.5 - tmp.y / 2) * H3}px)`; }
      },
      dispose() { sc.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); R3.dispose(); R3.forceContextLoss(); },
    };
  }
  /* ---------- run ---------- */
  let ui = 0;
  function frame(ms) {
    raf = 0; if (dead) return; const dt = Math.min(.1, (ms - last) / 1000 || .016); last = ms; now += dt; if (play) on += dt;
    if (!S.s) { const k = S.slow ? .16 : .55; for (const q of ['air', 'br', 'w', 'hr']) R[q] += (G[q] - R[q]) * Math.min(1, dt * 1.5); const gap = G.d - R.d, was = R.d; R.d += Math.sign(gap) * Math.min(Math.abs(gap), dt * (S.slow ? .78 : S.v || (S.r.v > MAX_UP ? 1.05 : .5))); const moving = Math.abs(gap) > .03; R.v += ((S.up ? moving || S.r.v > MAX_UP ? G.v : 0 : G.v) - R.v) * Math.min(1, dt * 3); R.t += dt; if (snd && S.ring && Math.floor(R.d) > Math.floor(was)) sound.fx('equalize'); swim(now, dt); } else { lock.hidden = true; stu?.frame(now, dt); }
    if (S.s) { if (pin.hidden !== true && !S.s.put.length) pin.hidden = true; } else pin.hidden = true;
    if ((ui += dt) > .12) { ui = 0; if (!S.s) { put(H, face(false)); put(W, face(true)); } const b = $('.wk-l [aria-current] i'); if (b) b.style.transform = `scaleX(${play ? clamp(on / LEN) : 0})`; }
    if (play && on > LEN && !(snd && window.speechSynthesis?.speaking && on < LEN + 6)) step(1);
    if (seen && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && seen && !dead && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const click = (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.ex) { go(+d.ex, 0); } else if (d.st) { play = false; go(ex, +d.st); } else if (d.pov) { pov = d.pov; pads(); } else if (b.classList.contains('wk-o')) { hud = !hud; if (snd) sound.fx(hud ? 'wake' : 'dismiss'); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 200); play = false; pads(); }
    else if (d.wk === 'play') { play = !play; on = 0; pads(); kick(); } else if (d.wk === 'next') step(1); else if (d.wk === 'snd') { snd = !snd; b.setAttribute('aria-checked', snd); sound.setSound(snd); sound.setVoice(snd); if (snd) { if (S.fx) sound.fx(S.fx); if (S.say) sound.say(S.say); } } };
  root.addEventListener('click', click); box.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = [e.clientX, turn]; box.setPointerCapture(e.pointerId); }); box.addEventListener('pointermove', (e) => { if (drag) turn = drag[1] - (e.clientX - drag[0]) * .007; }); for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { drag = null; });
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen && !opened) go(ex, st); if (!seen && snd) window.speechSynthesis?.cancel(); kick(); }, { rootMargin: '120px' }); io.observe(root); document.addEventListener('visibilitychange', kick);
  return { go: (e, i) => { play = false; go(e, i); }, dispose() { dead = true; io.disconnect(); document.removeEventListener('visibilitychange', kick); cancelAnimationFrame(raf); root.removeEventListener('click', click); sea?.dispose(); stu?.dispose(); } };
}
