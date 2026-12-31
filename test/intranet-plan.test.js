// Every set of answers must lead to one priced plan, and private information must never be sent to an online AI plan.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const list = Object.fromEntries([...read('store.js').matchAll(/^  (sw|box|f1|f2|f4): \{.*?p: (\d+)/gm)].map(m => [m[1], { p: +m[2] }]));
const box = { STORE: { P: list } }; box.window = box; vm.createContext(box); vm.runInContext(read('pay.js'), box); vm.runInContext(read('intranet-plan.js'), box);
const { Q, decide } = box.INTRANETPLAN, all = Q.reduce((rows, [k, , opts]) => rows.flatMap(r => opts.map(([v]) => ({ ...r, [k]: v }))), [{}]);
test('all 144 sets of answers give a plan that is in the Shop', () => { assert.equal(all.length, 144); for (const a of all) assert.ok(list[decide(a).id]?.p > 0, JSON.stringify(a)); });
test('private information never leads to an online AI plan', () => { for (const a of all) if (a.place !== 'web' && a.need !== 'docs' && a.size !== 'xl') assert.equal(decide(a).id, 'box'); });
test('a plan above the budget is always flagged', () => { for (const a of all) { const r = decide(a); assert.equal(r.over, list[r.id].p > +a.budget); } });
test('pay.js holds only public Stripe links, never a key', () => { assert.doesNotMatch(read('pay.js'), /['"](sk|rk|pk|whsec)_/); for (const u of Object.values(box.CRTI_PAY)) assert.match(u, /^$|^https:\/\/buy\.stripe\.com\/\w+$/); });
test('auth.js holds no secret key', () => assert.doesNotMatch(read('auth.js'), /key: '(sb_secret_|eyJ[^']*service)/));
