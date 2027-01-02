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

test('a case is stopped when it points to a person, and ordinary notes pass', () => {
  for (const x of ['Mr. Smith came in', 'Seen on 12/03/2026', 'Patient named Joe', 'Call 289 275 6369', 'Mail a@b.co', 'Lives in Oakville', 'Admitted March 3', 'L6H 1A1', 'OHIP on file']) assert.ok(N.ids(x, true).length, x);
  for (const x of ['Patient may improve. Pressure was 120/80 and the dose 5 mg.', 'The team was called at night, and the fever settled in 24 hours.']) assert.equal(N.ids(x, true).length, 0, x);
  assert.equal(N.ids('My supplier is called Blue Reef', false).length, 0);
});
test('every niche has an example to look at, and none breaks the rules', () => {
  const b = {}; b.window = b; vm.createContext(b); for (const f of ['citadel-app/core.js', 'citexamples.js']) vm.runInContext(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), b);
  for (const n of b.CITCORE.NICHES) if (n.id !== 'navy') assert.ok(b.CITEX.list(n.id).length, n.id);
  for (const r of b.CITEX.all) assert.equal(N.ids(r.title + ' ' + r.body, true).length, 0, r.id);
});
