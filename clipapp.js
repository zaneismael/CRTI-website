/* clipapp.js: puts the clip-on tutorial (clip3d.js, words in clipdata.js) into any page or app. CLIPON.html(kit) gives the slot, and the picture keeps its place when the page is redrawn. */
window.CLIPON = (() => {
'use strict';
const BASE = new URL('.', document.currentScript.src).href; let node = null, api = null, load = null, want = null;
const put = (slot, o = {}) => { slot ||= document.querySelector('[data-clipon]'); if (!slot?.isConnected) return; if (!node) { node = document.createElement('div'); node.innerHTML = '<p style="padding:30px;margin:0">Opening the tutorial…</p>'; } if (slot.firstChild !== node) slot.replaceChildren(node); want = o; load ||= import(new URL('clip3d.js', BASE).href).then(m => { api = m.tutorial(node, { kit: o.kit || 's', onStep: s => want?.onStep?.(s) }); if (want.at !== undefined) api.go(want.at); return api; }).catch(e => { console.warn('3D', e); load = null; node.innerHTML = window.CLIPS.filter(c => c.kits.includes('s')).map(c => `<h4>${c.n}</h4><p>${c.where}.</p><ol>${c.how.map(h => `<li>${h}</li>`).join('')}</ol>`).join(''); }); if (api && o.at !== undefined) api.go(o.at); };
const html = () => { setTimeout(put); return '<section class="stack" id="clipon"><div><h3 style="font-size:23px">Clip REMORA on, piece by piece</h3><p class="mut">Watch where each piece goes and how it grips the glass. Turn it, zoom in, and play it again.</p></div><div data-clipon></div></section>'; };
return { put, html };
})();
