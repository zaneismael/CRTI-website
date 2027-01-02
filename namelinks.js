/* namelinks.js: wherever a page names REMORA, DRACO or one of their kits, the name opens that product in the Shop, where its demo is too.
   It leaves alone the Shop, the cart, and names that are already part of a link, a button or a menu. */
(() => {
'use strict';
const TO = { 'REMORA Nano': 'nano', 'REMORA Standard': 'standard', 'REMORA Pro': 'pro', 'DRACO Scout': 'scout', 'DRACO Marsh': 'marsh', 'REMORA Smart BCD': 'bcd', 'REMORA DiveBot': 'full', DiveBot: 'full', REMORA: 'aremora', DRACO: 'adraco' };
const SKIPV = /^(shop|cart|privacy|terms|agreement|desk|credits)$/, NOT = 'a,button,label,summary,select,textarea,script,style,svg,nav,header,[role=button],[role=tab],[data-noi],[data-nl],.so,.sf,.ct,.twin,.ca-f,.d3p,canvas';
/* not linked: products with a page of their own, and names that only contain the word */
const RE = /(The )?\b(REMORA™? (?:Nano|Standard|Pro|Smart BCD|DiveBot|Tank|Colossus|Corals)|DRACO™? (?:Scout|Marsh|AI)|REMORA™? AI|DiveBot™? DEEPWARD|DiveBot|REMORA|DRACO)(™)?(?![\w’'-]*DEEPWARD)(?![A-Za-z])/g;
const id = n => TO[n.replace(/™/g, '').trim()];
const split = t => { const s = t.nodeValue; RE.lastIndex = 0; if (!RE.test(s)) return; RE.lastIndex = 0; const f = document.createDocumentFragment(); let at = 0, n = 0, m; while (m = RE.exec(s)) { const k = id(m[2]); if (!k || /^(™)? DEEPWARD/.test(s.slice(m.index + m[0].length))) continue; const i = m.index + (m[1] || '').length, name = m[2] + (m[3] || ''); f.append(s.slice(at, i)); const a = document.createElement('a'); a.href = '#shop'; a.dataset.shopitem = k; a.dataset.nl = a.dataset.notm = '1'; a.className = 'nl'; a.textContent = name; a.title = `See ${name.replace('™', '')} and its demo in the Shop`; f.append(a); at = i + name.length; n++; } if (!n) return; f.append(s.slice(at)); t.replaceWith(f); };
const main = document.getElementById('main'); if (!main) return;
document.head.append(Object.assign(document.createElement('style'), { textContent: 'a.nl{color:inherit;font:inherit;text-decoration:underline;text-decoration-color:#d0a865a6;text-decoration-thickness:1px;text-underline-offset:.18em}a.nl:hover{text-decoration-color:currentColor;text-decoration-thickness:2px}' }));
const on = () => (document.documentElement.lang || 'en').startsWith('en') && !SKIPV.test(location.hash.slice(1) || 'home');
const run = () => { due = 0; if (!on()) return; const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, { acceptNode: n => /REMORA|DRACO|DiveBot/.test(n.nodeValue) && !n.parentElement.closest(NOT) ? 1 : 2 }), L = []; let n; while (n = w.nextNode()) L.push(n); L.forEach(split); };
/* another language translates whole sentences, so the links step aside first */
const undo = () => main.querySelectorAll('a.nl').forEach(a => { const p = a.parentNode; a.replaceWith(a.textContent); p.normalize(); });
let due = 0; const soon = () => { if (!due) due = setTimeout(run, 120); };
new MutationObserver(soon).observe(main, { childList: true, subtree: true }); new MutationObserver(() => on() ? soon() : undo()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); soon();
})();
