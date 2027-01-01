/* globeband.js: the living citadel, directly under the opening picture. Ravens carry messages in and out along the network. Uses CITNET. */
(() => {
  const html = () => `<section class="gb" id="gb"><div class="w gb-w">
<div class="gb-t"><h2>Ravens carry what you choose, and nothing else.</h2>
<p>A keeper in one country asks a question. Somewhere else, a vet, a researcher or someone keeping the same animal has already answered it. The Citadel is how those two find each other, and the record of it comes back to both.</p>
<ul class="gb-l"><li><b>You decide what travels.</b> Nothing leaves your device until you send it.</li><li><b>Matched on what people know</b>, not on who paid to be seen.</li><li><b>Every product joins the same network</b>, from a home tank to a public aquarium.</li></ul>
<p class="gb-r"><a class="btn go" href="#join">Join The Citadel</a><a class="btn" href="#network">See how a match happens</a></p>
<p class="s mut">Drag the citadel to turn it. A picture of the plan: the network is not running yet.</p></div></div><div class="gb-g" id="gbg"></div></section>`;
  /* the citadel at sea, with ravens carrying messages in and out along the network */
  const after = () => {
    const el = document.getElementById('gbg'); if (!el || !window.CITNET) return;
    const R = CITNET.mount(el, { shift: (w, h) => w > 860 ? .23 : 0 }); R.mark.onclick = () => window.GATE?.open(); R.idle(true);
  };
  document.head.append(Object.assign(document.createElement('style'), {
    textContent: `.gb{position:relative;overflow:hidden;background:#05090d;color:#eef1f4;isolation:isolate;margin-top:clamp(20px,3vw,44px)}
.gb-g{position:absolute;inset:0;z-index:0}.gb::after{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(90deg,#05090d 0,#05090df7 30%,#05090dcc 41%,#05090d00 60%),linear-gradient(0deg,#0a0d11 0,#0a0d1100 14%)}
.gb-w{position:relative;z-index:2;min-height:clamp(600px,56vw,800px);display:grid;align-content:center;pointer-events:none}.gb-w a{pointer-events:auto}
.gb-t{display:grid;gap:14px;width:min(100%,500px);padding-block:50px}
.gb-t h2{margin:0;font-size:clamp(30px,3.6vw,50px);line-height:1.05}
.gb-t p{margin:0;color:#c8ced5}.gb-l{list-style:none;margin:4px 0 0;padding:0;display:grid;gap:9px}
.gb-l li{padding-left:0;color:#c8ced5}.gb-l li::before{content:none!important}.gb-l b{color:#eef1f4;font-weight:600}
.gb-r{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0 0}
@media(max-width:860px){.gb{display:flex;flex-direction:column}.gb-g{position:relative;inset:auto;height:min(118vw,520px);order:0}.gb::after{display:none}.gb-w{min-height:0;order:1}.gb-t{width:100%;padding-block:22px 40px}.gb-r .btn{flex:1 1 auto;text-align:center}}`
  }));
  window.GLOBEBAND = { html, after };
})();
