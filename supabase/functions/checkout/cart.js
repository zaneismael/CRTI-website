// [name, dollars, how often it repeats, needs a delivery address, 1 = deposit or full price, 2 = tester place, deposit only]
export const PRICES = {
  nano: ['REMORA Nano', 714, '', 1, 1], standard: ['REMORA Standard', 1374, '', 1, 1], pro: ['REMORA Pro', 2199, '', 1, 1],
  scout: ['DRACO Scout', 494, '', 1, 1], marsh: ['DRACO Marsh', 659, '', 1, 1],
  spora: ['CRTI Smart Petri Dish', 1860, '', 1, 1], scope: ['CRTI Smart Microscope', 2540, '', 1, 1], labkit: ['CRTI Culture Kit', 4090, '', 1, 1],
  emp: ['RavenForge One AI employee, setup', 199, '', 0, 0], f1: ['RavenForge Pilot', 1500, '', 0, 0], f2: ['RavenForge Small office, setup', 3500, '', 0, 0], f3: ['RavenForge Your own model, setup', 9500, '', 0, 0], sw: ['RavenForge Custom software, setup', 3900, '', 0, 0], box: ['RavenForge Own LLM, own network, setup', 11500, '', 0, 0],
  dive: ['REMORA DiveBot sensor kit, tester place', 1349, '', 0, 2], full: ['REMORA DiveBot Full Set, tester place', 2290, '', 0, 2], bcd: ['REMORA Smart BCD, tester place', 1299, '', 0, 2],
  found: ['Citadel founder, one year', 49, '', 0, 0], spon: ['Founding sponsor', 50, 'month', 0, 0]
};
export const DEPOSIT = .2;
export function build(body, P, site) {
  const list = Object.entries(body?.items ?? {}); if (!list.length || list.length > 20) throw Error('Your cart is empty.');
  const f = new URLSearchParams(), every = new Set(); let ship = 0;
  list.forEach(([id, n], i) => {
    if (!Object.hasOwn(P, id)) throw Error('One item is not for sale online.'); if (!Number.isInteger(n) || n < 1 || n > 20) throw Error('Please check the quantities.');
    const [name, price, again, post, part] = P[id], dep = part === 2 || part === 1 && body.way !== 'full', k = `line_items[${i}]`; if (again) every.add(again); if (post) ship = 1;
    f.set(k + '[quantity]', String(n)); f.set(k + '[price_data][currency]', 'cad'); f.set(k + '[price_data][unit_amount]', String((dep ? Math.round(price * DEPOSIT) : price) * 100)); f.set(k + '[price_data][product_data][name]', dep ? `Refundable deposit: ${name}` : name); if (again) f.set(k + '[price_data][recurring][interval]', again);
  });
  if (every.size > 1) throw Error('Please buy items with different billing periods separately.');
  f.set('mode', every.size ? 'subscription' : 'payment'); f.set('success_url', site + '/?paid=1#cart'); f.set('cancel_url', site + '/#cart');
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email ?? '')) f.set('customer_email', String(body.email).slice(0, 160));
  f.set('metadata[name]', String(body.name ?? '').slice(0, 100)); f.set('metadata[place]', String(body.place ?? '').slice(0, 120)); f.set('metadata[pay]', body.way === 'full' ? 'full price' : 'deposit'); f.set('metadata[cart]', JSON.stringify(Object.fromEntries(list)).slice(0, 490));
  if (ship) ['CA', 'US'].forEach((c, i) => f.set(`shipping_address_collection[allowed_countries][${i}]`, c)); return f;
}
