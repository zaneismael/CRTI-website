// The profession tools must work, stay honest, and every item with a price must have a place for its payment link.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const b = { document: { createElement: () => ({}), head: { append() {} }, getElementById: () => null, querySelectorAll: () => [], querySelector: () => null, addEventListener() {} }, localStorage: { getItem: () => null }, addEventListener() {}, URL, console, setTimeout, clearTimeout }; b.window = b; vm.createContext(b);
for (const f of ['pay.js', 'citadel-app/core.js', 'store.js', 'tools.js', 'compliance.js']) vm.runInContext(read(f), b);
test('every item with a price has a slot in pay.js, and only Stripe links fit', () => {
  for (const [i, x] of Object.entries(b.STORE.P)) if (!x.quote && !x.test && !x.gone && !x.soon && x.p && x.p < 45000 && (!x.pre || x.order)) assert.ok(i in b.CRTI_PAY, i);
  for (const [i, u] of Object.entries(b.CRTI_PAY)) assert.match(u, /^$|^https:\/\/buy\.stripe\.com\/\w+$/, i);
});
test('dive gear never gets a single link: tester places go through the checkout, which only takes a deposit', () => { for (const [i, x] of Object.entries(b.STORE.P)) if (x.g === 'dive') assert.ok(!(i in b.CRTI_PAY), i); });
test('the link check finds the real owner', () => {
  const c = b.TOOLS.check;
  assert.equal(c('https://google.com.account-help.example/verify').host, 'account-help.example'); assert.ok(c('https://google.com.account-help.example/x').bad.length);
  assert.ok(c('http://paypa1.com').bad.some(x => /imitates paypal/.test(x))); assert.equal(c('https://www.google.com/maps').bad.length, 0); assert.equal(c('https://www.canada.ca/en.html').bad.length, 0);
  assert.equal(c('https://news.example.co.uk/a').host, 'example.co.uk'); assert.ok(c('https://google.com@evil.example/').bad.some(x => /@/.test(x))); assert.ok(c('javascript:alert(1)').bad.length); assert.equal(c(''), null);
});
test('the pH curve is right at both ends and at the middle', () => { const p = b.TOOLS.ph; assert.ok(Math.abs(p(0, .1) - 1) < .01); assert.ok(Math.abs(p(25, .1) - 7) < .01); assert.ok(p(45, .1) > 12); });
test('the colony counter counts what is on the picture', () => {
  const N = 260, d = new Uint8ClampedArray(N * N * 4), dot = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) d[((y + j) * N + x + i) * 4 + 2] = 230; };
  dot(60, 60, 5); dot(120, 90, 4); dot(180, 180, 6); let r = b.TOOLS.count({ data: d }); assert.equal(r.length, 3); assert.ok(r.every(x => !x.ask)); dot(69, 60, 5); r = b.TOOLS.count({ data: d }); assert.equal(r.length, 3); assert.equal(r.filter(x => x.ask).length, 1);
});
test('Hammurabi quotes only clauses that exist, and admits a gap', () => { const { QA, DOC } = b.TOOLS; for (const q of QA) for (const c of q[1]) assert.ok(DOC.some(d => +d[0] === c)); assert.ok(QA.some(q => !q[1].length)); });
test('no tool carries a price or claims to be certified', () => { for (const t of Object.values(b.CITCORE.TOOLS)) { assert.equal(t.price, undefined); assert.ok(b.CITCORE.NICHES.some(n => t.for.includes(n.id))); } for (const p of b.COMPLIANCE.P) assert.doesNotMatch(p[3], /is certified|has passed/); });
