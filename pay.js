/* Stripe payment links. Paste a link that starts with https://buy.stripe.com/ between the quotes, and that Pay button appears on the site.
   These links are public by design. Never put a Stripe key (sk_ or rk_) in this file: this repository is public.
   The names match the products in store.js. "planning" is the planning session on the private intranet page. */
window.CRTI_PAY = {
  planning: '',  // Private intranet planning session, CAD 250, one time
  f1: '',        // RavenForge Pilot, CAD 1,500, one time
  spon: ''       // Founding sponsor, CAD 50, every month
};
