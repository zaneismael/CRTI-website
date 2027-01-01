/* The hardware in each box must match the software that reads it. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { CHANNELS, SensorHub, SimulatedDive } from '../dive/sensors.js';
import { RANGE, parse } from '../dive/hardware.js';

const connect = (app, kind, host) => { const w = { window: {}, document: { addEventListener() {} }, setTimeout }; w.window.CONNECT = null; vm.runInNewContext(readFileSync(new URL(`../apps/${app}/connect.js`, import.meta.url), 'utf8'), w); return w.window.CONNECT({ kind, host: () => host, esc: String, save() {}, draw() {}, focus() {}, home() {} }); };
const KITS = { nano: ['remora', 'aqua'], standard: ['remora', 'aqua'], pro: ['remora', 'aqua'], scout: ['draco', 'terra'], marsh: ['draco', 'terra'] };
/* a reading, and the words that must be in the shop's list for that box, or for the box it builds on */
const SOLD = { sal: /salinity/i, ph: /pH probe/, mic: /microscope/i, cam2: /second camera/i, dose: /dosing/i, temp: /temperature probes/i, level: /water level/i, leakpad: /leak/i, camera: /camera/i, bask: /basking|air and water probes/i, cool: /cool end/i, water: /water probes/i, hum: /humidity/i, cut: /cut-off/i };
const shop = readFileSync(new URL('../store.js', import.meta.url), 'utf8'), line = (id) => shop.match(new RegExp(`^  ${id}: \\{.*$`, 'm'))[0].match(/ c: \[(.*?)\], t:/)[1];

test('both apps carry the same connection code', () => assert.equal(readFileSync(new URL('../apps/remora/connect.js', import.meta.url), 'utf8'), readFileSync(new URL('../apps/draco/connect.js', import.meta.url), 'utf8')));
test('each box lists the sensors the shop sells in it, and no others', () => {
  const text = { nano: line('nano'), standard: line('nano') + line('standard'), pro: line('nano') + line('standard') + line('pro'), scout: line('scout'), marsh: line('marsh') };
  for (const [id, [app, kind]] of Object.entries(KITS)) {
    const host = { name: 'Test', box: id }, c = connect(app, kind, host), has = c.BOX[id][1].split(' ');
    for (const [s, word] of Object.entries(SOLD)) if ((kind === 'aqua') === ['sal', 'ph', 'mic', 'cam2', 'dose', 'temp', 'camera'].includes(s) || ['level', 'leakpad'].includes(s)) assert.equal(has.includes(s), word.test(text[id]), `${id}: ${s}`);
    assert.equal(c.total, has.length); assert.equal(c.count(host), has.length);
  }
});
test('a Nano has no pH reading or pH alarm', () => { const t = { name: 'N', box: 'nano', con: null }, c = connect('remora', 'aqua', t); assert.equal(c.has(t, 'ph'), false); assert.equal(c.alarm(t, { id: 'gone' }), false); assert.equal(c.alarm(t, { id: 'leak' }), true); });
test('every live dive reading can arrive from a real board', () => {
  const live = Object.keys(CHANNELS).filter((c) => !CHANNELS[c].disabled); assert.deepEqual(Object.keys(RANGE).sort(), live.sort());
  assert.deepEqual(parse(JSON.stringify({ v: 1, t: 'hello', channels: live })).channels, live);
  assert.deepEqual(parse('{"v":1,"t":"read","d":{"resp":14,"cell":80,"leak":1}}').d, { resp: 14, cell: 80, leak: 1 }); assert.deepEqual(parse('{"v":1,"t":"read","d":{"resp":900,"cell":140}}').d, {});
});
test('the simulated dive fills every live reading', () => { const h = new SensorHub(), s = new SimulatedDive(); h.attach(s); s.order = 'down'; s.step(.2); assert.deepEqual(h.online(), { up: 12, of: 12 }); });
