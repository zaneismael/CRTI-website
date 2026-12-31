// The exchange must never overstate what an owner keeps, and every kind of work must have a possible buyer.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const box = {}; box.window = box; vm.createContext(box); vm.runInContext(fs.readFileSync(new URL('../citadel-app/core.js', import.meta.url), 'utf8'), box); vm.runInContext(fs.readFileSync(new URL('../exchange.js', import.meta.url), 'utf8'), box);
const { worth, split, match, est, source } = box.EXCHANGE;
test('the worked example adds up', () => { const w = worth({ h: 60, r: 35, rare: 1, docs: 1 }); assert.equal(w.low, 740); assert.equal(w.mid, 1450); assert.equal(w.high, 2200); });
test('the owner and CRTI together get exactly the price', () => { for (const x of [1, 99, 1450, 40000]) { const s = split(x); assert.equal(s.you + s.fee, x); assert.ok(s.you > s.fee || x === 1); } });
test('better explained work is worth more', () => assert.ok(worth({ h: 60, r: 35, rare: 1, docs: 2 }).mid > worth({ h: 60, r: 35, rare: 1, docs: 0 }).mid));
test('every niche that may sell has a source, a match and an estimate that grows with time', () => { for (const n of box.CITCORE.NICHES.filter(n => n.sell)) { assert.ok(match(n.id).length > 1, n.id); assert.ok(source(n.id).name, n.id); const b = { id: n.id, units: 1, good: 85, rare: 1, docs: 1 }, a = est({ ...b, weeks: 4 }).v, z = est({ ...b, weeks: 40 }).v; assert.ok(z.mid > a.mid && a.low > 0 && a.low < a.high, n.id); } });
test('unusable readings lower the estimate', () => { const b = { id: 'auto', units: 1, weeks: 26, rare: 1, docs: 1 }; assert.ok(est({ ...b, good: 40 }).v.mid < est({ ...b, good: 90 }).v.mid); });
