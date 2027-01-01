// The savings sum must be honest arithmetic, and booking requests must stay private.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), b = {}; b.window = b; vm.createContext(b); vm.runInContext(read('colossus-biz.js'), b); const { sum } = b.COLBIZ;
const v = { visits: 1000, bad: 2, each: 1500, stock: 1000, cut: 10, stop: 50, years: 2 };
test('the sum adds up', () => { const r = sum(v); assert.equal(r.now, 16000); assert.equal(r.save, 1200 + 2000); assert.equal(r.limit, 6400); });
test('no assumed saving means no saving, and it never saves more than it costs', () => { assert.equal(sum({ ...v, cut: 0, stop: 0 }).save, 0); const r = sum({ ...v, cut: 80, stop: 80 }); assert.ok(r.save <= r.now); });
test('requests can be added but not read, and nobody can confirm their own', () => { const q = read('supabase/consultations.sql'); assert.match(q, /enable row level security/); assert.doesNotMatch(q, /grant[^;]*(select|update|delete)/i); assert.doesNotMatch(q.match(/grant insert \(([^)]*)\)/)[1], /status/); });
