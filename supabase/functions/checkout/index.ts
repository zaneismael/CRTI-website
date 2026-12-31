// Opens one Stripe Checkout page for a whole cart. Runs on Supabase, never in the browser.
// The Stripe key lives only in Supabase:  supabase secrets set STRIPE_SECRET_KEY=...   Never write it in this repository.
// Deploy:  supabase functions deploy checkout --no-verify-jwt
// Prices are fixed here, in Canadian dollars, so nobody can change them from the page. test/checkout.test.js keeps them equal to store.js.
import { PRICES, build } from './cart.js';
const SITE = 'https://crti.ca', OK = new Set([SITE, 'https://www.crti.ca']);
Deno.serve(async (req) => {
  const from = req.headers.get('origin') ?? '', head = { 'Access-Control-Allow-Origin': OK.has(from) ? from : SITE, 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json', Vary: 'Origin' };
  const say = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: head });
  if (req.method === 'OPTIONS') return new Response(null, { headers: head });
  if (req.method !== 'POST') return say(405, { error: 'Use POST.' });
  const key = Deno.env.get('STRIPE_SECRET_KEY'); if (!key) return say(503, { error: 'Card payment is not open yet.' });
  let form; try { form = build(await req.json(), PRICES, SITE); } catch (e) { return say(400, { error: (e as Error).message }); }
  const r = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/x-www-form-urlencoded' }, body: form });
  const j = await r.json(); if (!r.ok) { console.error('stripe', j.error?.type, j.error?.code); return say(502, { error: 'Stripe did not accept the order.' }); }
  return say(200, { url: j.url });
});
