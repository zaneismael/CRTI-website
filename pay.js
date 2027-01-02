/* Stripe payment links. Paste a link that starts with https://buy.stripe.com/ between the quotes, and that Pay button appears on the site.
   These links are public by design. Never put a Stripe key (sk_ or rk_) in this file: this repository is public.
   The names match the products in store.js. "planning" is the planning session on the private intranet page. */
window.CRTI_PAY = {
  planning: '',  // Private intranet planning session, CAD 250, one time
  f1: '',        // RavenForge Pilot, CAD 1,500, one time
  spon: '',      // Founding sponsor, CAD 50, every month
  // RavenForge. These links take the setup price. Monthly care is billed after the agreement is signed.
  emp: '',       // One AI employee, CAD 199, one time
  f2: '',        // Small office, CAD 3,500, one time
  f3: '',        // Your own model, CAD 9,500, one time
  box: '',       // Own LLM, own network, CAD 11,500, one time
  sw: '',        // Custom software, from CAD 3,900, one time
  // Memberships
  // Breeding on request. In Stripe choose "Customers choose what to pay". Only people with a written quote use it.
  breed: '',     // Breeding request, the agreed amount, one time
  // Device pre-orders. In Stripe, turn on "Collect customers' addresses: billing and shipping" for each one.
  nano: '',      // REMORA Nano, CAD 725, one time
  standard: '',  // REMORA Standard, CAD 1,750, one time
  pro: '',       // REMORA Pro, CAD 2,390, one time
  scout: '',     // DRACO Scout, CAD 620, one time
  marsh: '',     // DRACO Marsh, CAD 675, one time
  spora: '',     // CRTI Smart Petri Dish, CAD 1,875, one time
  scope: '',     // CRTI RavenScope, CAD 2,550, one time
  labkit: ''     // CRTI Culture Kit, CAD 4,125, one time
};
/* One checkout for the whole cart, every product included. It opens by itself once supabase/functions/crti is deployed and STRIPE_SECRET_KEY is set in Supabase.
   No product has to be made in Stripe: names and prices come from supabase/functions/crti/cart.js. Until then, the cart uses the single links above. */
window.CRTI_CHECKOUT = '';
window.addEventListener?.('load', () => { const u = window.AUTH?.config?.url; if (u) fetch(u + '/functions/v1/crti').then(r => r.ok && r.json()).then(j => { if (j && j.cart) { window.CRTI_CHECKOUT = u + '/functions/v1/crti'; dispatchEvent(new Event('crti-checkout')); } }).catch(() => {}); });
