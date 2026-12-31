// [name, dollars, how often it repeats, needs a delivery address, gets the member discount]
export const PRICES = {
  nano: ['REMORA Nano', 649, '', 1, 1], standard: ['REMORA Standard', 1249, '', 1, 1], pro: ['REMORA Pro', 1999, '', 1, 1],
  scout: ['DRACO Scout', 449, '', 1, 1], marsh: ['DRACO Marsh', 599, '', 1, 1],
  spora: ['CRTI Smart Petri Dish', 1690, '', 1, 0], scope: ['CRTI Smart Microscope', 2390, '', 1, 0], labkit: ['CRTI Culture Kit', 3790, '', 1, 0],
  emp: ['RavenForge One AI employee, setup', 199, '', 0, 1], f1: ['RavenForge Pilot', 1500, '', 0, 0], f2: ['RavenForge Small office, setup', 3500, '', 0, 0], f3: ['RavenForge Your own model, setup', 9500, '', 0, 0], sw: ['RavenForge Custom software, setup', 3900, '', 0, 0], box: ['RavenForge Own LLM, own network, setup', 11500, '', 0, 0],
  ins: ['Insight membership', 72, 'year', 0, 0], prof: ['Professional membership', 290, 'year', 0, 0], found: ['Citadel founder, one year', 49, '', 0, 0], spon: ['Founding sponsor', 50, 'month', 0, 0]
};
export function build(body, P, site) {
  const list = Object.entries(body?.items ?? {}); if (!list.length || list.length > 20) throw Error('Your cart is empty.');
  const f = new URLSearchParams(), ids = list.map(x => x[0]), cut = ids.includes('prof') ? .1 : ids.includes('ins') ? .05 : 0, every = new Set(); let ship = 0;
  list.forEach(([id, n], i) => {
    if (!Object.hasOwn(P, id)) throw Error('One item is not for sale online.'); if (!Number.isInteger(n) || n < 1 || n > 20) throw Error('Please check the quantities.');
    const [name, price, again, post, less] = P[id], k = `line_items[${i}]`; if (again) every.add(again); if (post) ship = 1;
    f.set(k + '[quantity]', String(n)); f.set(k + '[price_data][currency]', 'cad'); f.set(k + '[price_data][unit_amount]', String(Math.round(price * 100 * (less ? 1 - cut : 1)))); f.set(k + '[price_data][product_data][name]', name); if (again) f.set(k + '[price_data][recurring][interval]', again);
  });
  if (every.size > 1) throw Error('Please buy the sponsor spot and the membership separately.');
  f.set('mode', every.size ? 'subscription' : 'payment'); f.set('success_url', site + '/?paid=1#cart'); f.set('cancel_url', site + '/#cart');
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email ?? '')) f.set('customer_email', String(body.email).slice(0, 160));
  f.set('metadata[name]', String(body.name ?? '').slice(0, 100)); f.set('metadata[place]', String(body.place ?? '').slice(0, 120)); f.set('metadata[cart]', JSON.stringify(Object.fromEntries(list)).slice(0, 490));
  if (ship) ['CA', 'US'].forEach((c, i) => f.set(`shipping_address_collection[allowed_countries][${i}]`, c)); return f;
}
