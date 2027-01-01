/* globeband.js: the living citadel, directly under the opening picture. Ravens carry messages in and out along the network. Uses CITNET. */
(() => {
  const html = () => `<section class="gb" id="gb"><div class="w gb-w">
<div class="gb-t"><p class="gb-s"><i aria-hidden="true"></i><b>Something is coming.</b><span>The Citadel opens soon</span></p><h2>Ravens carry what you choose, and nothing else.</h2>
<p>A keeper in one country asks a question. Somewhere else, a vet, a researcher or someone keeping the same animal has already answered it. The Citadel is how those two find each other, and the record of it comes back to both.</p>
<ul class="gb-l"><li><b>You decide what travels.</b> Nothing leaves your device until you send it.</li><li><b>Matched on what people know</b>, not on who paid to be seen.</li><li><b>Every product joins the same network</b>, from a home tank to a public aquarium.</li></ul>
<p class="gb-r"><a class="btn go" href="#join">Join The Citadel</a><a class="btn" href="#network">See how a match happens</a></p>
<p class="s mut">Drag the citadel to turn it. A picture of the plan: the network is not running yet.</p></div></div><div class="gb-g" id="gbg"></div></section>`;
  /* the opening of the homepage: the living citadel fills the first screen */
  const hero = () => `<section class="gb gb-h" id="gb"><div class="w gb-w"><div class="gb-t"><p class="gb-s"><i aria-hidden="true"></i><b>Something is coming.</b><span>The Citadel opens soon</span></p><h1>Where intelligence meets life.</h1><p>Our instruments read what you care for. Ravens carry what you choose to share to The Citadel, and bring back an answer from someone who has seen it before.</p><p class="gb-r"><a class="btn go" href="#devices">Find your device</a><a class="btn" href="#join">Join The Citadel</a><button type="button" class="btn" data-go="joincit">Contribute to it</button></p><p class="s mut">Drag the citadel to turn it. A picture of the plan: the network is not running yet.</p></div></div><div class="gb-g" id="gbg"></div></section>`;
  /* the citadel at sea, with ravens carrying messages in and out along the network */
  const after = () => {
    const el = document.getElementById('gbg'); if (!el || !window.CITNET) return;
    const R = CITNET.mount(el, { shift: (w, h) => w > 860 ? .26 : 0 }); R.mark.onclick = () => window.GATE?.open(); R.idle(true);
  };
  document.head.append(Object.assign(document.createElement('style'), {
    textContent: `.gb{position:relative;overflow:hidden;background:#05090d;color:#eef1f4;isolation:isolate;margin-top:clamp(20px,3vw,44px)}
.gb-g{position:absolute;inset:0;z-index:0}.gb::after{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(90deg,#05090de6 0,#05090dc4 30%,#05090d8a 41%,#05090d00 60%),linear-gradient(0deg,#0a0d11 0,#0a0d1100 14%)}
.gb-w{position:relative;z-index:2;min-height:clamp(600px,56vw,800px);display:grid;align-content:center;pointer-events:none}.gb-w a{pointer-events:auto}
.gb-t{display:grid;gap:14px;width:min(100%,500px);padding-block:50px}
.gb-t h2{margin:0;font-size:clamp(30px,3.6vw,50px);line-height:1.05}
.gb-t p{margin:0;color:#c8ced5}.gb-l{list-style:none;margin:4px 0 0;padding:0;display:grid;gap:9px}
.gb-l li{padding-left:0;color:#c8ced5}.gb-l li::before{content:none!important}.gb-l b{color:#eef1f4;font-weight:600}
.gb-r{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0 0}
.gb .gb-s,.gt .gb-s{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;justify-self:start;align-self:flex-start;margin:0;padding:8px 18px 8px 14px;border-radius:99px;border:1px solid #e2b769;background:#0a1016c7;font-size:16px;line-height:1.3;color:#f4dcae;box-shadow:0 0 34px #e2b76938}.gb .gb-s b,.gt .gb-s b{color:#fff3d6;font-weight:600}.gb-s i{width:10px;height:10px;border-radius:50%;background:#ffc46b;box-shadow:0 0 0 0 #ffc46b;animation:gb-s 2.4s ease-out infinite}@keyframes gb-s{0%{box-shadow:0 0 0 0 #ffc46bb0}80%,100%{box-shadow:0 0 0 16px #ffc46b00}}@media(prefers-reduced-motion:reduce){.gb-s i{animation:none}}.gb-h{margin-top:-88px}.gb-h .gb-w{min-height:max(640px,100svh)}.gb-h .gb-t{width:min(100%,500px);padding-top:110px}.gb-h h1{margin:0;font:400 clamp(50px,6.3vw,104px)/.95 Anton,Impact,sans-serif!important;text-transform:uppercase;letter-spacing:.002em!important;color:#f6efe0;text-shadow:0 2px 30px #03070b}.gb-h .gb-t p{font-size:clamp(17px,1.35vw,20px);color:#dfe4e8}.gb-h .gb-t .s{font-size:14px;color:#aab3ba}.gb.gb-h::after{background:linear-gradient(90deg,#04080ce6 0,#04080cb8 26%,#04080c00 56%),linear-gradient(0deg,#0a0d11 0,#0a0d1100 16%),linear-gradient(180deg,#04080c99 0,#04080c00 16%)}.gb button{pointer-events:auto}
@media(max-width:860px){.gb-h{margin-top:-20px}.gb-h .gb-w{min-height:0}.gb-h .gb-t{padding-top:6px;margin-top:-34px;position:relative}.gb-h .gb-g{height:min(122vw,540px)}.gb-h h1{font-size:clamp(46px,14vw,74px)!important}.gb{display:flex;flex-direction:column}.gb-g{position:relative;inset:auto;height:min(118vw,520px);order:0}.gb::after{display:none}.gb-w{min-height:0;order:1}.gb-t{width:100%;padding-block:22px 40px}.gb-r .btn{flex:1 1 auto;text-align:center}}`
  }));
  window.GLOBEBAND = { html, hero, after };
})();
