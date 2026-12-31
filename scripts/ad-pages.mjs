// Makes one short address for each profession, for ads: crti.ca/for/mechanic opens #made-auto. Run: node scripts/ad-pages.mjs
// The picture and words here are what people see when the link is shared.
import fs from 'node:fs'; import vm from 'node:vm';
const root = new URL('../', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8');
export function make() {
  const b = { STORE: { P: {} }, TOOLS: {}, SPOTS: {}, AUTH: {} }; b.window = b; vm.createContext(b); vm.runInContext(read('citadel-app/core.js'), b); vm.runInContext(read('made.js'), b);
  const C = b.CITCORE, e = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return C.NICHES.map(n => { const a = C.account(n.id), s = b.MADE.slug(n.id), t = `CRTI for the ${a.title.toLowerCase()}`, img = `https://crti.ca/img/${b.MADE.image(n)}.webp`;
    return [s, n.id, `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(t)}</title><meta name="description" content="${e(a.why)}"><link rel="canonical" href="https://crti.ca/for/${s}/"><meta property="og:title" content="${e(t)}"><meta property="og:description" content="${e(a.why)}"><meta property="og:image" content="${img}"><meta property="og:url" content="https://crti.ca/for/${s}/"><meta name="twitter:card" content="summary_large_image"><script>location.replace('../../' + location.search + '#made-${n.id}')</script></head><body style="background:#07090b;color:#f0eadc;font:20px system-ui;padding:40px"><h1>${e(t)}</h1><p>${e(a.why)}</p><p><a style="color:#d8b06c" href="../../#made-${n.id}">Continue to CRTI</a></p></body></html>\n`]; });
}
if (process.argv[1] && process.argv[1].endsWith('ad-pages.mjs')) { for (const [s, , h] of make()) { const d = new URL(`for/${s}/`, root); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(new URL('index.html', d), h); } console.log(make().map(x => x[0]).join(' ')); }
