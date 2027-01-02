/* The Citadel network: matching gives its reason, and the one file to paste into Supabase is up to date. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { joined } from '../scripts/setup-sql.mjs';
const w = { window: {} }; vm.runInNewContext(readFileSync(new URL('../citnetwork.js', import.meta.url), 'utf8'), w); const N = w.window.CITNETWORK;
const R = (id, title, body, niche = 'fish', more = {}) => ({ id, title, body, niche, ...more });
test('the closest record comes first, and says which words it shares', () => {
  const q = R(1, 'White spots on my yellow tang', 'Spots on the fins after I added a new fish.'), L = [q, R(2, 'Tang with white spots', 'The spots came after a new fish. Quarantine helped.'), R(3, 'Best light for corals', 'Blue light in the evening.'), R(4, 'My own note on tang spots', 'White spots again.', 'fish', { mine: true })];
  const m = N.match(q, L); assert.equal(m[0].r.id, 2); assert.ok(m[0].both.includes('tang')); assert.equal(m.some(x => x.r.id === 3 || x.r.id === 4 || x.r.id === 1), false);
});
test('it works in Arabic too', () => { const m = N.match(R(1, 'بقع بيضاء على السمكة', 'ظهرت بقع بيضاء بعد إضافة سمكة جديدة'), [R(2, 'بقع بيضاء', 'كانت بقع بيضاء على الزعانف')]); assert.equal(m.length, 1); });
test('setup.sql is made from the three files', () => assert.equal(readFileSync(new URL('../supabase/setup.sql', import.meta.url), 'utf8'), joined()));
