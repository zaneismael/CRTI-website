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
  ins: '',       // Insight, CAD 72, every year
  prof: '',      // Professional, CAD 290, every year
  found: '',     // Citadel founder, CAD 49, one time, for a year
  // Breeding on request. In Stripe choose "Customers choose what to pay". Only people with a written quote use it.
  breed: '',     // Breeding request, the agreed amount, one time
  // Device pre-orders. In Stripe, turn on "Collect customers' addresses: billing and shipping" for each one.
  nano: '',      // REMORA Nano, CAD 649, one time
  standard: '',  // REMORA Standard, CAD 1,249, one time
  pro: '',       // REMORA Pro, CAD 1,999, one time
  scout: '',     // DRACO Scout, CAD 449, one time
  marsh: '',     // DRACO Marsh, CAD 599, one time
  spora: '',     // CRTI Smart Petri Dish, CAD 1,690, one time
  scope: '',     // CRTI Smart Microscope, CAD 2,390, one time
  labkit: ''     // CRTI Culture Kit, CAD 3,790, one time
};
/* One checkout for the whole cart. After supabase/functions/checkout is deployed, put its address here, such as
   https://YOUR-PROJECT.supabase.co/functions/v1/checkout. While it is empty, the cart uses the single links above. */
window.CRTI_CHECKOUT = '';
