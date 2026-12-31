// The exchange must never overstate what an owner keeps, and every kind of work must have a possible buyer.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const box = {}; box.window = box; vm.createContext(box); vm.runInContext(fs.readFileSync(new URL('../exchange.js', import.meta.url), 'utf8'), box);
const { worth, split, match, KIND } = box.EXCHANGE;
test('the worked example adds up', () => { const w = worth({ h: 60, r: 35, rare: 1, docs: 1 }); assert.equal(w.low, 740); assert.equal(w.mid, 1450); assert.equal(w.high, 2200); });
test('the owner and CRTI together get exactly the price', () => { for (const x of [1, 99, 1450, 40000]) { const s = split(x); assert.equal(s.you + s.fee, x); assert.ok(s.you > s.fee || x === 1); } });
test('better explained work is worth more', () => assert.ok(worth({ h: 60, r: 35, rare: 1, docs: 2 }).mid > worth({ h: 60, r: 35, rare: 1, docs: 0 }).mid));
test('every kind has a match', () => { for (const k in KIND) assert.ok(match(k).length > 0, k); });
