/* Three demonstrations on one stage: the full-lens vision, what a first prototype could show, and the BCD touch panel.
   Nothing 3D loads until the visitor asks for it. */
const VIEWS = [
  ['module', 'Small corner display', 'The first prototype. One small screen at the edge of your view, so the water stays clear.'],
  ['lens', 'Whole-lens vision', 'Light across the whole lens. This is a long-term idea, and it can be turned off too. No display we can buy today does this under water.'],
  ['panel', 'BCD touch panel', 'The screen on the shoulder strap, worked with a gloved finger. Tap to wake it, then go down.'],
];
export const HTML = `<section class="rd-w rd-look" id="rd-look"><div class="in"><h2>Look through the goggles</h2><div class="rd-tabs" role="group" aria-label="Choose a demonstration">${VIEWS.map(([k, n], i) => `<button type="button" data-look="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div><p class="rd-about">${VIEWS[0][2]}</p></div>
 <div class="rd-stagebox"><div class="rd-poster" style="background-image:url(img/abyss-module.webp)"><button type="button" class="gold" data-lookgo>Start the 30 metre dive</button></div></div>
 <div class="rd-go" hidden>${[['story', 'Play the 30 metre dive'], ['down', 'Descend'], ['hold', 'Hold'], ['up', 'Ascend'], ['hard', 'Swim hard'], ['new', 'New dive']].map(([k, n]) => `<button type="button" data-lookdo="${k}">${n}</button>`).join('')}</div>
 <div class="in"><p class="rd-fine" style="margin-top:14px">Simulated readings. No goggles or panel have been built.</p></div></section><div data-hudlab></div>`;
export function mountLook(root) {
  { const n = root.parentNode?.querySelector('[data-hudlab]'); if (n) import('./hudlab.js').then((m) => { if (n.isConnected) m.mountLab(n, document.getElementById('rdive')?.dataset.v === 'navy'); }).catch((e) => console.warn(e)); }
  const $ = (s) => root.querySelector(s), box = $('.rd-stagebox'), go = $('.rd-go'); let view = 'module', lit = true, hud = null, panel = null, timer = 0, dead = false, busy = false, hello = null;
  const css = () => { if (!document.querySelector('link[href$="dive/panel.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'dive/panel.css'; document.head.append(l); } };
  const clear = () => { clearInterval(timer); hud?.dispose(); panel?.dispose(); hud = panel = null; };
  const poster = () => { clear(); go.hidden = true; box.innerHTML = `<div class="rd-poster" style="background-image:url(img/abyss-${view}.webp)"><button type="button" class="gold" data-lookgo>Start the 30 metre dive</button></div>`; };
  const light = (x) => { lit = x; hud.show(x); const b = $('[data-lookoff]'); if (b) { b.textContent = x ? 'Turn display off' : 'Turn display on'; b.setAttribute('aria-pressed', !x); } };
  const story = () => { hud.set('tech'); hud.wake(); hud.order('down'); clearInterval(timer); timer = setInterval(() => { if (!hud) return clearInterval(timer); if (hud.sim.depth > 23.5) { clearInterval(timer); hud.effort(3); } }, 300); };
  async function start() { if (busy) return; busy = true; css(); try { const { mountHud } = await import('./hud.js'); if (dead || view === 'panel') return; box.innerHTML = '<div></div>'; hud = mountHud(box.firstChild); hud.view(view); if (hello) hud.feed(hello); $('.hd-view').insertAdjacentHTML('beforeend', '<button type="button" class="rd-off" data-lookoff></button>'); light(true); go.hidden = false; story(); } catch (e) { console.warn(e); $('.rd-about').textContent = 'The demonstration could not load. Refresh the page to try again.'; } finally { busy = false; } }
  async function strap() { clear(); css(); go.hidden = true; const { mountPanel } = await import('./panel.js'); if (dead || view !== 'panel') return; box.innerHTML = '<div class="rd-pnl"><div></div></div>'; // kept apart from the page's own button styles
    const shade = box.firstChild.firstChild.attachShadow({ mode: 'open' }); shade.innerHTML = '<link rel="stylesheet" href="dive/panel.css"><div></div>'; panel = mountPanel(shade.lastChild); }
  const DO = { story, down: () => hud.order('down'), hold: () => hud.order('hold'), up: () => hud.order('up'), hard: () => hud.effort(3), new: () => hud.wake() };
  const click = (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.look) { const was = view; view = d.look; root.querySelectorAll('[data-look]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('.rd-about').textContent = VIEWS.find((x) => x[0] === view)[2]; if (view === 'panel') { if (was !== 'panel') strap(); } else if (hud) { hud.view(view); light(true); } else poster(); }
    else if ('lookoff' in d) { if (hud) light(!lit); }
    else if ('lookgo' in d) start(); else if (d.lookdo && hud) { if (d.lookdo !== 'story') clearInterval(timer); DO[d.lookdo](); } };
  root.addEventListener('click', click);
  return { feed(m) { if (!m || m.t === 'hello') hello = m; hud?.feed(m); }, dispose() { dead = true; clear(); root.removeEventListener('click', click); } };
}
