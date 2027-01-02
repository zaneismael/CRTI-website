/* Measuring from photos: a shape is recognised whatever the photo's size or place, and the height follows the front glass. */
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { test } from 'node:test'; import vm from 'node:vm';
const b = {}; b.window = b; b.self = b; vm.createContext(b); for (const f of ['apps/remora/twinplan.js', 'scan.js']) vm.runInContext(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), b);
const { PLAN, SCAN } = b, known = Object.keys(PLAN.SHAPES).filter(s => s !== 'own'), put = (P, w, d) => P.map(p => [400 + p[0] * w, 300 + p[1] * d]);
test('each tank shape is recognised', () => { for (const s of known) { const o = PLAN.SHAPES[s].out || [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]], r = SCAN.fit(put(o, 500, 250), PLAN.SHAPES, known); assert.equal(r.shape, s); assert.ok(Math.abs(r.ratio - .5) < .03, s); } });
test('an odd outline is kept as it is', () => { const star = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283, r = i % 2 ? .22 : .5; return [Math.cos(a) * r, Math.sin(a) * r]; }), r = SCAN.fit(put(star, 300, 300), PLAN.SHAPES, known); assert.equal(r.shape, 'own'); assert.equal(r.pts.length, 16); assert.ok(r.pts.every(v => v >= .2 && v <= 1)); });
test('height comes from the front glass', () => assert.ok(Math.abs(SCAN.tall([[0, 0], [200, 0], [200, 90], [0, 90]]) - .45) < 1e-9));
