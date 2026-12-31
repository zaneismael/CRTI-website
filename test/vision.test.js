import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Vision, SEE, keyOf, parseSee, practiceEyes } from '../dive/vision.js';
import { parse, HardwareLink } from '../dive/hardware.js';
import { SPECIES } from '../dive/knowledge.js';

const B = [.5, .5, .2, .2], see = (f, o) => parseSee({ f, o }), one = (f, c, b = B) => see(f, [{ b, c }]);
/* n frames, a tenth of a second apart */
const run = (v, n, make, f0 = 0) => { for (let i = 0; i < n; i++) v.take(make(f0 + i), (f0 + i) / 10); return (f0 + n - 1) / 10; };
const TURTLE = [['Chelonia mydas', .85], ['Eretmochelys imbricata', .1]];

test('every named species can be matched from its scientific name', () => {
  for (const [k, s] of Object.entries(SPECIES)) if (!s.unknown) assert.equal(keyOf(` ${s.latin.toUpperCase()} `), k);
  for (const x of ['', 'constructor', '__proto__', 'turtle', 'Pterois miles']) assert.equal(keyOf(x), null);
});
test('broken detections are dropped', () => {
  for (const m of [{}, { f: -1, o: [] }, { f: 1.5, o: [] }, { f: 1, o: {} }]) assert.equal(parseSee(m), null);
  const c = [['Chelonia mydas', .9]];
  for (const o of [null, {}, { b: B }, { b: [.5, .5, 0, .2], c }, { b: [.5, .5, 2, .2], c }, { b: ['.5', .5, .2, .2], c }, { b: B, c: [] }, { b: B, c: [['Chelonia mydas', '0.9']] }, { b: B, c: [['Chelonia mydas', 1.4]] }, { b: B, c: [['Chelonia mydas', .9], ['Eretmochelys imbricata', .9]] }, { b: B, c: [['a', .3], ['A ', .3]] }]) assert.deepEqual(see(1, [o]).o, [], JSON.stringify(o));
  assert.equal(see(1, Array(20).fill({ b: B, c })).o.length, SEE.most);
});
test('a name needs several frames that agree', () => {
  const v = new Vision(); let t = run(v, 4, (f) => one(f, TURTLE)); assert.equal(v.centre(t).sure, false);
  t = run(v, 6, (f) => one(f, TURTLE), 4); const x = v.centre(t); assert.equal(x.key, 'turtle'); assert.equal(x.pc, 85); assert.equal(x.warn, false); assert.equal(v.tracks.length, 1);
});
test('look-alikes, weak guesses and species outside the library are never named', () => {
  for (const c of [[['Chelonia mydas', .5], ['Eretmochelys imbricata', .45]], [['Chelonia mydas', .4]], [['Eretmochelys imbricata', .95]]]) { const v = new Vision(), t = run(v, 12, (f) => one(f, c)); assert.equal(v.centre(t).sure, false); assert.equal(v.centre(t).key, null); }
  const v = new Vision(), t = run(v, 12, (f) => one(f, [[f % 2 ? 'Chelonia mydas' : 'Mobula alfredi', .95]])); assert.equal(v.centre(t).sure, false);
});
test('a possible venomous animal is warned about before it is named', () => {
  for (const c of [[['Pterois volitans', .2], ['Pterois miles', .2]], [['Synanceia verrucosa', .5]]]) { const v = new Vision(), t = run(v, 3, (f) => one(f, c)), x = v.centre(t); assert.equal(x.warn, true); assert.equal(x.sure, false); }
});
test('two animals keep their own names, and a lost one is forgotten', () => {
  const v = new Vision(), two = (f) => see(f, [{ b: [.3 + f * .005, .5, .2, .2], c: TURTLE }, { b: [.7 - f * .005, .5, .2, .2], c: [['Mobula alfredi', .9]] }]); let t = run(v, 10, two);
  assert.deepEqual(v.read(t).map((x) => x.key).sort(), ['manta', 'turtle']); const id = v.read(t)[0].id;
  t = run(v, 10, (f) => see(f, []), 10); assert.deepEqual(v.read(t), []); assert.equal(v.get(id, t), null); assert.equal(v.state(t), 'on');
});
test('a silent or frozen camera shows as lost, not as empty water', () => {
  const v = new Vision(); assert.equal(v.state(0), 'off'); const t = run(v, 10, (f) => one(f, TURTLE)); assert.equal(v.state(t + 2), 'lost'); assert.deepEqual(v.read(t + 2), []);
  for (let i = 0; i < 30; i++) v.take(one(9, TURTLE), t + i / 10); assert.equal(v.state(t + 3), 'lost');
});
test('a board is heard only after it names its camera model', () => {
  const line = JSON.stringify({ v: 1, t: 'see', f: 1, o: [{ b: B, c: TURTLE }] }) + '\n', got = []; let text;
  const link = new HardwareLink({ id: 'b', quality: 'measured', open(t) { text = t; }, send() {}, close() {} }, { onSee: (m) => got.push(m) }); link.start(() => {});
  text('{"v":1,"t":"hello","channels":["depth"]}\n' + line); assert.equal(link.vision, null); assert.equal(got.length, 0);
  text('{"v":1,"t":"hello","channels":[],"vision":{"model":"reef 0.1"}}\n' + line.slice(0, 30)); text(line.slice(30)); assert.equal(link.vision.model, 'reef 0.1'); assert.equal(got.length, 1);
});
test('the largest message fits on one line', () => {
  const c = Array.from({ length: 3 }, (_, i) => ['Carcharhinus amblyrhynchos' + i, .333]), l = JSON.stringify({ v: 1, t: 'see', f: 1e6, o: Array(SEE.most).fill({ b: [.1234, .1234, .1234, .1234], c }) });
  assert.ok(l.length <= 2000, l.length); assert.equal(parse(l).o.length, SEE.most);
});
test('the pretend camera uses the same messages, and never names the school', () => {
  const pos = (z) => ({ distanceTo: () => z }), sea = { st: { cam: { position: {} } }, life: [{ key: 'lion', pos: pos(3) }, { key: 'school', pos: pos(4) }], project: (p) => ({ x: p === sea.life[0].pos ? .5 : .6, y: .5 }) }, look = practiceEyes(sea), v = new Vision(); let t = 0;
  for (; t < 2; t += .05) { const m = look(t, 1.6); if (m) v.take(parse(m), t); }
  const r = v.read(t - .05); assert.deepEqual(r.map((x) => x.key), ['lion', null]); assert.equal(r[0].warn, true);
});
