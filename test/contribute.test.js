// The contributor dashboard must never overstate a person's part or value.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), box = {}; box.window = box; vm.createContext(box); vm.runInContext(read('contribute.js'), box);
const { sum } = box.CONTRIB, base = { n: 'fish', kits: 1, weeks: 12, good: 80, notes: 4, people: 500, income: 50000 };
test('the worked example adds up', () => { const r = sum(base); assert.ok(Math.abs(r.live - 67.2) < 1e-9); assert.ok(Math.abs(r.mine - 87.2) < 1e-9); assert.ok(Math.abs(r.value - 15000 * 87.2 / (87.2 + 499 * 50)) < 1e-6); });
test('no one can be worth more than the pool', () => { for (const people of [1, 10, 5000]) for (const kits of [1, 20]) { const r = sum({ ...base, people, kits }); assert.ok(r.share <= 1 && r.value <= r.pool); } });
test('nothing given is worth nothing', () => { const r = sum({ ...base, n: 'know', notes: 0 }); assert.equal(r.share, 0); assert.equal(r.value, 0); });
test('the pool matches the share page', () => { const pct = +read('citadel-plus.js').match(/PCT = (\d+)/)[1]; assert.ok(Math.abs(sum(base).pool - base.income * pct / 100) < 1e-6); });
