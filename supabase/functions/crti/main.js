// The server side of crti.ca: the shop's checkout, AI matching, and paying for a connection.
// index.ts is this file with cart.js and match.js inside it, ready to paste into Supabase. Made by: node scripts/function-one.mjs
// Secrets, set in Supabase under Edge Functions, Secrets. Never write one in this repository, which is public:
//   ANTHROPIC_API_KEY       switches on the chat in the REMORA and DRACO apps, AI matching, and the AI moderator, which reads every post before it shows
//   STRIPE_SECRET_KEY       switches on card payment
//   STRIPE_WEBHOOK_SECRET   lets a paid connection open by itself
// "Verify JWT" must be off for this function, because Stripe has no Supabase sign-in. People are checked below instead.
import { PRICES, build } from './cart.js';
import { ask, judge, read, said, signed, talk, verdict } from './match.js';
export function serve(env, fetch) {
  const SITE = 'https://crti.ca', OK = new Set([SITE, 'https://www.crti.ca']), URL_ = env('SUPABASE_URL'), MODEL = env('CITADEL_MODEL') || 'claude-sonnet-5-6';
  const secret = () => { try { const k = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}'); if (k.default) return k.default; } catch { /* older projects */ } return env('SUPABASE_SERVICE_ROLE_KEY') || ''; };
  const keyed = k => ({ apikey: k, ...(k.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + k }) });
  const db = async (path, o = {}) => { const r = await fetch(`${URL_}/rest/v1/${path}`, { ...o, headers: { ...keyed(secret()), 'Content-Type': 'application/json', ...o.headers } }); if (!r.ok) { console.error('db', path.split('?')[0], r.status); throw Error('db'); } const t = await r.text(); return t ? JSON.parse(t) : null; };
  const rpc = (f, a) => db('rpc/' + f, { method: 'POST', body: JSON.stringify(a) });
  const person = async req => { const a = req.headers.get('authorization') ?? ''; if (!/^Bearer .{20,}/.test(a)) return null; const r = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: secret(), Authorization: a } }); return r.ok ? (await r.json()).id ?? null : null; };
  const stripe = async (path, form, once) => { const r = await fetch('https://api.stripe.com/v1/' + path, { method: 'POST', headers: { Authorization: 'Bearer ' + env('STRIPE_SECRET_KEY'), 'Content-Type': 'application/x-www-form-urlencoded', ...(once ? { 'Idempotency-Key': once } : {}) }, body: form }), j = await r.json(); if (!r.ok) { console.error('stripe', j.error?.type, j.error?.code); throw Error('stripe'); } return j; };
  const UUID = /^[0-9a-f-]{36}$/;
  return async req => {
    const from = req.headers.get('origin') ?? '', head = { 'Access-Control-Allow-Origin': OK.has(from) ? from : SITE, 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Content-Type': 'application/json', Vary: 'Origin' }, say = (status, body) => new Response(JSON.stringify(body), { status, headers: head });
    if (req.method === 'OPTIONS') return new Response(null, { headers: head });
    const pays = !!env('STRIPE_SECRET_KEY'), opens = pays && !!env('STRIPE_WEBHOOK_SECRET');
    if (req.method === 'GET') return say(200, { cart: pays, match: !!env('ANTHROPIC_API_KEY'), check: !!env('ANTHROPIC_API_KEY'), chat: !!env('ANTHROPIC_API_KEY'), pay: opens });
    if (req.method !== 'POST') return say(405, { error: 'Use POST.' });
    try {
      const text = await req.text(); if (text.length > 300000) return say(413, { error: 'Too long.' });
      /* ---- Stripe says that something was paid ---- */
      if (req.headers.get('stripe-signature')) {
        if (!opens || !await signed(text, req.headers.get('stripe-signature'), env('STRIPE_WEBHOOK_SECRET'))) return say(400, { error: 'Not signed.' });
        const ev = JSON.parse(text), s = ev.data?.object; if (!/^checkout\.session\.(completed|async_payment_succeeded)$/.test(ev.type) || s?.payment_status !== 'paid' || !UUID.test(s.metadata?.link ?? '')) return say(200, { ok: 1 });
        const was = await rpc('citadel_paid', { session: s.id, link: s.metadata.link, cents: s.currency === 'cad' ? s.amount_total - (s.total_details?.amount_tax || 0) : 0 });
        if (was === 'refund' && s.payment_intent) await stripe('refunds', new URLSearchParams({ payment_intent: s.payment_intent }), 'refund-' + s.id); return say(200, { ok: 1 });
      }
      let body; try { body = JSON.parse(text); } catch { return say(400, { error: 'Not readable.' }); }
      /* ---- the shop ---- */
      if (body.items) { if (!pays) return say(503, { error: 'Card payment is not open yet.' }); let form; try { form = build(body, PRICES, SITE); } catch (e) { return say(400, { error: e.message }); } return say(200, { url: (await stripe('checkout/sessions', form)).url }); }
      /* ---- members only from here ---- */
      const uid = await person(req); if (!uid) return say(401, { error: 'Please sign in first.' });
      const claude = async b => { const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': env('ANTHROPIC_API_KEY'), 'anthropic-version': '2026-10-21' }, body: JSON.stringify(b) }); if (!r.ok) { console.error('anthropic', r.status, (await r.json().catch(() => ({}))).error?.type); return null; } return r.json(); };
      if (body.do === 'chat') {
        if (!env('ANTHROPIC_API_KEY')) return say(503, { error: 'The chat is not switched on yet.' }); const t = talk(body, MODEL); if (!t) return say(400, { error: 'Write a message first.' });
        const left = await rpc('crti_chat', { who: uid }); if (!(left >= 0)) return say(429, { error: 'That is 40 messages today. The library still answers, and the chat is back tomorrow.' });
        const got = said(await claude(t)); return got ? say(200, { text: got, left }) : say(502, { error: 'The AI did not answer. Please try again in a minute.' });
      }
      if (body.do === 'check') {
        if (!env('ANTHROPIC_API_KEY')) return say(503, { error: 'The AI moderator is not switched on yet.' }); if (!UUID.test(body.record ?? '')) return say(400, { error: 'Choose one of your posts.' });
        const post = await rpc('citadel_check', { who: uid, rec: body.record }); if (!post) return say(404, { error: 'A person at CRTI will look at this post.' });
        const got = await claude(judge(post, MODEL)); if (!got) return say(502, { error: 'Our checker did not answer. Please try again in a minute.' }); const v = verdict(got); await rpc('citadel_verdict', { rec: body.record, ok: v.ok, note: v.note }); return say(200, v);
      }
      if (body.do === 'match') {
        if (!env('ANTHROPIC_API_KEY')) return say(503, { error: 'AI matching is not switched on yet.' }); if (!UUID.test(body.record ?? '')) return say(400, { error: 'Choose one of your records.' });
        const pool = await rpc('citadel_pool', { who: uid, rec: body.record }); if (!pool?.mine) return say(404, { error: pool?.why === 'limit' ? 'That is the limit for one day. Please try again tomorrow.' : 'Choose one of your own records.' }); if (!pool.others.length) return say(200, { matches: [] });
        const got = await claude(ask(pool.mine, pool.others, MODEL)); if (!got) return say(502, { error: 'The AI did not answer. Please try again in a minute.' });
        const found = read(got, pool.others); await rpc('citadel_found', { who: uid, rec: body.record, hits: found }); return say(200, { matches: found });
      }
      if (body.do === 'pay') {
        if (!opens) return say(503, { error: 'Card payment is not open yet.' }); if (!UUID.test(body.link ?? '')) return say(400, { error: 'Choose a connection.' });
        const l = (await db(`citadel_links?select=id,price&id=eq.${body.link}&asker=eq.${uid}&status=eq.accepted&price=gt.0`))?.[0]; if (!l) return say(404, { error: 'That connection is not ready to pay for.' });
        const f = new URLSearchParams({ mode: 'payment', success_url: SITE + '/?connected=1#network', cancel_url: SITE + '/#network', 'metadata[link]': l.id, 'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'cad', 'line_items[0][price_data][unit_amount]': String(Math.round(l.price * 100)), 'line_items[0][price_data][product_data][name]': 'One connection in The Citadel' }); return say(200, { url: (await stripe('checkout/sessions', f)).url });
      }
      return say(400, { error: 'Nothing to do.' });
    } catch (e) { console.error('crti', e.message); return say(500, { error: 'Something went wrong. Please try again.' }); }
  };
}
