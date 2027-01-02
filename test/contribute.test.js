// The contributor dashboard must never overstate a person's part or value.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), box = {}; box.window = box; vm.createContext(box); vm.runInContext(read('citadel-app/core.js'), box); vm.runInContext(read('contribute.js'), box);
const { sum } = box.CONTRIB, base = { n: 'fish', kits: 1, weeks: 12, good: 80, notes: 4, people: 500 };
test('the worked example adds up', () => { const r = sum(base); assert.ok(Math.abs(r.live - 67.2) < 1e-9); assert.ok(Math.abs(r.mine - 87.2) < 1e-9); assert.ok(Math.abs(r.value - 87.2 * .06 * .5 * .3) < 1e-9); });
test('value grows with the niche, then stops', () => { const v = people => sum({ ...base, people }).value; assert.ok(v(10) < v(500) && v(500) < v(1000)); assert.equal(v(1000), v(5000)); });
test('nothing given is worth nothing', () => { const r = sum({ ...base, n: 'know', notes: 0 }); assert.equal(r.share, 0); assert.equal(r.value, 0); });
test('the pool matches the share page', () => { const pct = +read('citadel-plus.js').match(/PCT = (\d+)/)[1]; assert.equal(box.CITCORE.POOL * 100, pct); });
test('the app and the exchange use the same fee', () => { vm.runInContext(read('exchange.js'), box); assert.equal(box.CITCORE.split(1450).you, box.EXCHANGE.split(1450).you); });
test('only the navy field has nothing to sell, and every other field names a buyer', () => { for (const n of box.CITCORE.NICHES) assert.equal(n.sell, n.id !== 'navy', n.id); assert.equal(new Set(box.CITCORE.NICHES.map(n => n.id)).size, box.CITCORE.NICHES.length); });
test('every gate is listed once, and points to a real niche', () => {
  box.document = { createElement: () => ({}), head: { append() {} } }; vm.runInContext(read('professions.js'), box); const G = box.GATES, ids = G.GROUPS.flatMap(g => g[2]);
  assert.equal(new Set(ids).size, ids.length); for (const p of G.PEOPLE) assert.ok(ids.includes(p.id), p.id);
  for (const m of read('citadel-area.js').matchAll(/\{ id: '([a-z-]+)', n: '[^']+', v:/g)) assert.ok(ids.includes(m[1]), m[1]);
  for (const k of Object.values(G.NICHE)) assert.ok(box.CITCORE.NICHES.some(n => n.id === k), k);
});
test('device prices match the store, dive gear is never on sale, and every niche has an account', () => {
  const b = { document: { createElement: () => ({}), head: { append() {} }, getElementById: () => null, addEventListener() {} }, localStorage: { getItem: () => null }, CRTI_PAY: {} }; b.window = b; vm.createContext(b); vm.runInContext(read('citadel-app/core.js'), b); vm.runInContext(read('store.js'), b);
  for (const [k, d] of Object.entries(b.CITCORE.DEVICES)) { assert.equal(d.price, b.STORE.P[k].p, k); assert.equal(d.when, b.STORE.P[k].t, k); assert.equal(!!b.STORE.P[k].order, d.sale, k); if (b.STORE.P[k].g === 'dive') assert.equal(d.sale, false); }
  for (const n of b.CITCORE.NICHES) assert.notEqual(b.CITCORE.account(n.id).title, 'Member', n.id);
});
test('each way to contribute has real accounts, and doctors are told patient cases are never sold', () => {
  box.document = { addEventListener() {} }; vm.runInContext(read('roles.js'), box); const R = box.CONTRIBAS.L;
  for (const r of R) for (const a of r.acc) assert.ok(box.CITCORE.NICHES.some(n => n.id === a), a);
  assert.match(R.find(r => r.id === 'doctor').never, /never sold/);
});
test('every profession on the hardware front page has a device, a reason and a buyer', () => {
  const kit = vm.runInNewContext('(' + read('devices.js').match(/BYKIT = (\{[^}]+\})/)[1] + ')');
  for (const [k, ids] of Object.entries(kit)) for (const i of ids) { assert.ok(box.CITCORE.devices(i).some(d => d.id === k), k + ' ' + i); assert.ok(box.CITCORE.account(i).why, i); assert.ok(box.CITCORE.niche(i).buyer, i); }
});
