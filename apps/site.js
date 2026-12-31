/* Prices and orders live in one place, the Shop on crti.ca, so an installed app can never show an old price. */
(() => {
  if (!window.STORE) return; const forge = document.title === 'RavenForge';
  STORE.mount = el => { el.innerHTML = `<section class="slab stack" style="max-width:640px"><h2 style="margin:0">The Shop is on crti.ca</h2><p>Every price, deposit and order is there, always up to date.</p><p><a class="go" href="../../index.html#shop" style="display:inline-flex;align-items:center;min-height:48px;padding:10px 22px;border-radius:8px;background:#12171c;color:#fff;text-decoration:none;font-weight:600;border:1px solid #6c747d">Open the Shop</a></p></section>`; };
})();
