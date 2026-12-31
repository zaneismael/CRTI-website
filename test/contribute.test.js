// The contributor dashboard must never overstate a person's part or value.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), box = {}; box.window = box; vm.createContext(box); vm.runInContext(read('citadel-app/core.js'), box); vm.runInContext(read('contribute.js'), box);
const { sum } = box.CONTRIB, base = { n: 'fish', kits: 1, weeks: 12, good: 80, notes: 4, people: 500 };
test('the worked example adds up', () => { const r = sum(base); assert.ok(Math.abs(r.live - 67.2) < 1e-9); assert.ok(Math.abs(r.mine - 87.2) < 1e-9); assert.ok(Math.abs(r.value - 87.2 * 5 * .5 * .3) < 1e-9); });
test('value grows with the niche, then stops', () => { const v = people => sum({ ...base, people }).value; assert.ok(v(10) < v(500) && v(500) < v(1000)); assert.equal(v(1000), v(5000)); });
test('nothing given is worth nothing', () => { const r = sum({ ...base, n: 'know', notes: 0 }); assert.equal(r.share, 0); assert.equal(r.value, 0); });
test('the pool matches the share page', () => { const pct = +read('citadel-plus.js').match(/PCT = (\d+)/)[1]; assert.equal(box.CITCORE.POOL * 100, pct); });
test('the app and the exchange use the same fee', () => { vm.runInContext(read('exchange.js'), box); assert.equal(box.CITCORE.split(1450).you, box.EXCHANGE.split(1450).you); });
test('only the navy field has nothing to sell, and every other field names a buyer', () => { for (const n of box.CITCORE.NICHES) assert.equal(n.sell, n.id !== 'navy', n.id); assert.equal(new Set(box.CITCORE.NICHES.map(n => n.id)).size, box.CITCORE.NICHES.length); });
