/* THE CITADEL: the one shared file for CRTI ecosystem names, product labels and the Citadel bar.
   Edit it here in shared/, then run `npm run sync-citadel` to copy it into every app.
   Use: <script src="crti-citadel.js" data-product="remora"></script> at the end of <body>.
   HONESTY RULE: a service is shown as live only when STATE says so, and STATE may say so only when a real backend exists. */
(function () {
  'use strict';
  const me = document.currentScript, product = (me && me.dataset.product) || 'crti';
  const NAMES = { citadel: 'The Citadel', network: 'The Citadel', core: 'Citadel Core', id: 'Citadel ID', link: 'Citadel Link', nexus: 'Citadel Nexus', shield: 'Citadel Shield' };
  const TAGLINE = 'Many intelligences. One fortress.';
  /* 'concept' = planned, nothing behind it yet. 'live' = a real backend answers. Change one only with the backend that supports it. */
  const STATE = { network: 'concept', core: 'concept', id: 'concept', link: 'concept', nexus: 'concept', shield: 'concept' };
  const A = 'https://claude.ai/artifact/';
  /* open: anyone can open the link. Others open only for the owner until they are shared. */
  const PRODUCTS = {
    remora: { name: 'REMORA', what: 'Aquatic and marine intelligence', color: '#45e3e6', url: A + 'GP1wf7mYVnVYWosFeA9RPC', open: true, chips: [['on', 'citadel'], ['net'], ['devices']], sim: true },
    draco: { name: 'DRACO', what: 'Reptile and terrarium intelligence', color: '#7fbf95', url: A + 'L6GW4w2sksk2hztbQSfhoe', open: true, chips: [['on', 'citadel'], ['active'], ['net']], sim: true },
    forge: { name: 'RavenForge', what: 'Private AI models you own', color: '#ff7a3d', url: A + '8FLmttBM9tMwKohXAXhUqN', open: true, chips: [['by', 'core'], ['safe', 'shield'], ['nexus']], note: 'forgeNote', noLink: true },
    vault: { name: 'Raven Vault', what: 'Financial intelligence', color: '#c4a46b', url: A + '5WPD8t5n79dJTob262bwSw', chips: [['on', 'citadel'], ['safe', 'shield'], ['id']], note: 'vaultNote', noLink: true },
    hammurabi: { name: 'HAMMURABI OS', what: 'Legal intelligence', color: '#c0a568', url: A + 'ArN4NTUizySqcnTSyntXsg#hammurabi', open: true, chips: [['id'], ['safe', 'shield']], note: 'lawNote', noLink: true },
    crti: { name: 'CRTI', what: 'Corporate website', color: '#d9b477', url: A + 'ArN4NTUizySqcnTSyntXsg', chips: [['on', 'citadel']], noLink: true }
  };
  /* English, French and Arabic are complete. Other languages translate the bar and show the panel in English. */
  const T = {
    en: { on: 'Connected to {x}', by: 'Powered by {x}', safe: 'Protected by {x}', tag: 'Concept', net: 'Citadel Status', devices: 'Citadel Link Devices', active: 'Citadel Link Active', nexus: 'Citadel Nexus Integration', id: 'Citadel ID',
      lead: 'The Citadel is the planned ecosystem joining CRTI’s products. The labels on the bar show the design. None of these services is running yet.', open: 'Open the Citadel panel', close: 'Close', planned: 'Not live yet', live: 'Live',
      hNet: 'Citadel status', tNet: 'The Citadel is not open to connect to yet.', online: 'This device has an internet connection.', offline: 'This device is offline.',
      hId: 'Your Citadel ID', tId: 'One account for every CRTI product is planned. Until then, each app keeps the sign-in it has now.',
      hDev: 'Connected devices', tDev: 'No devices are connected. Readings shown in this app are simulated.', tNoDev: 'This app does not use hardware.',
      hApp: 'Switch app', here: 'You are here', priv: 'Not public yet',
      hPriv: 'Privacy and permissions', tPriv: 'CRTI apps do not share your data with each other. If sharing is ever offered, it will be off until you turn it on.',
      hNote: 'Notifications', tNote: 'None. Notices will appear here once The Citadel opens.',
      forgeNote: 'RavenForge runs on its own. Private models stay under their owner’s control, and being part of The Citadel never shares them or their data with CRTI or other users.',
      vaultNote: 'Raven Vault is a demonstration with invented money. CRTI is not a bank, holds no financial licence and offers no deposit insurance. Financial information stays separate from every other CRTI app.',
      lawNote: 'Legal documents and client information stay separate from every other CRTI app.' },
    fr: { on: 'Connecté à {x}', by: 'Propulsé par {x}', safe: 'Protégé par {x}', tag: 'Concept', net: 'État de The Citadel', devices: 'Appareils Citadel Link', active: 'Citadel Link actif', nexus: 'Intégration Citadel Nexus', id: 'Citadel ID',
      lead: 'The Citadel est l’écosystème prévu pour relier les produits de CRTI. Les mentions de la barre montrent la conception. Aucun de ces services ne fonctionne encore.', open: 'Ouvrir le panneau Citadel', close: 'Fermer', planned: 'Pas encore actif', live: 'Actif',
      hNet: 'État de The Citadel', tNet: 'The Citadel n’est pas encore ouverte aux connexions.', online: 'Cet appareil est connecté à Internet.', offline: 'Cet appareil est hors ligne.',
      hId: 'Votre Citadel ID', tId: 'Un compte unique pour tous les produits CRTI est prévu. D’ici là, chaque application garde sa connexion actuelle.',
      hDev: 'Appareils connectés', tDev: 'Aucun appareil n’est connecté. Les mesures affichées dans cette application sont simulées.', tNoDev: 'Cette application n’utilise pas de matériel.',
      hApp: 'Changer d’application', here: 'Vous êtes ici', priv: 'Pas encore public',
      hPriv: 'Confidentialité et autorisations', tPriv: 'Les applications CRTI ne partagent pas vos données entre elles. Si un partage est proposé un jour, il restera désactivé jusqu’à ce que vous l’activiez.',
      hNote: 'Notifications', tNote: 'Aucune. Les avis apparaîtront ici à l’ouverture de The Citadel.',
      forgeNote: 'RavenForge fonctionne de façon autonome. Les modèles privés restent sous le contrôle de leur propriétaire. Faire partie de The Citadel ne les partage jamais, ni leurs données, avec CRTI ou d’autres utilisateurs.',
      vaultNote: 'Raven Vault est une démonstration avec de l’argent fictif. CRTI n’est pas une banque, ne détient aucun permis financier et n’offre aucune assurance-dépôts. Les données financières restent séparées de toutes les autres applications CRTI.',
      lawNote: 'Les documents juridiques et les renseignements des clients restent séparés de toutes les autres applications CRTI.' },
    ar: { on: 'متصل بـ {x}', by: 'مدعوم من {x}', safe: 'محمي بواسطة {x}', tag: 'تصور أولي', net: 'حالة The Citadel', devices: 'أجهزة Citadel Link', active: 'Citadel Link نشط', nexus: 'تكامل Citadel Nexus', id: 'Citadel ID',
      lead: 'The Citadel هي المنظومة المخطط لها لربط منتجات CRTI. تعرض عبارات الشريط التصميم فقط، ولا تعمل أي من هذه الخدمات بعد.', open: 'افتح لوحة Citadel', close: 'إغلاق', planned: 'لم يعمل بعد', live: 'يعمل',
      hNet: 'حالة The Citadel', tNet: 'لم تُفتح The Citadel للاتصال بعد.', online: 'هذا الجهاز متصل بالإنترنت.', offline: 'هذا الجهاز غير متصل بالإنترنت.',
      hId: 'حساب Citadel ID', tId: 'نخطط لحساب واحد لكل منتجات CRTI. وحتى ذلك الحين يحتفظ كل تطبيق بطريقة الدخول الحالية.',
      hDev: 'الأجهزة المتصلة', tDev: 'لا توجد أجهزة متصلة. القراءات المعروضة في هذا التطبيق محاكاة.', tNoDev: 'لا يستخدم هذا التطبيق أي أجهزة.',
      hApp: 'التبديل بين التطبيقات', here: 'أنت هنا', priv: 'غير متاح للعامة بعد',
      hPriv: 'الخصوصية والأذونات', tPriv: 'لا تتشارك تطبيقات CRTI بياناتك فيما بينها. وإذا أتيحت المشاركة يومًا ما فستبقى متوقفة حتى تفعّلها بنفسك.',
      hNote: 'الإشعارات', tNote: 'لا توجد إشعارات. ستظهر هنا عند افتتاح The Citadel.',
      forgeNote: 'يعمل RavenForge بشكل مستقل. تبقى النماذج الخاصة تحت سيطرة مالكها، ولا يعني الانضمام إلى The Citadel مشاركتها أو مشاركة بياناتها مع CRTI أو مع مستخدمين آخرين.',
      vaultNote: 'Raven Vault عرض تجريبي بأموال وهمية. CRTI ليست بنكًا ولا تحمل ترخيصًا ماليًا ولا تقدم تأمينًا على الودائع. تبقى المعلومات المالية منفصلة عن جميع تطبيقات CRTI الأخرى.',
      lawNote: 'تبقى المستندات القانونية ومعلومات العملاء منفصلة عن جميع تطبيقات CRTI الأخرى.' },
    es: { on: 'Conectado a {x}', by: 'Con tecnología de {x}', safe: 'Protegido por {x}', tag: 'Concepto' }, pt: { on: 'Conectado a {x}', by: 'Com tecnologia {x}', safe: 'Protegido por {x}', tag: 'Conceito' },
    de: { on: 'Verbunden mit {x}', by: 'Unterstützt von {x}', safe: 'Geschützt durch {x}', tag: 'Konzept' }, it: { on: 'Connesso a {x}', by: 'Basato su {x}', safe: 'Protetto da {x}', tag: 'Concetto' },
    nl: { on: 'Verbonden met {x}', by: 'Mogelijk gemaakt door {x}', safe: 'Beschermd door {x}', tag: 'Concept' }, pl: { on: 'Połączono z {x}', by: 'Obsługiwane przez {x}', safe: 'Chronione przez {x}', tag: 'Koncepcja' },
    sv: { on: 'Ansluten till {x}', by: 'Drivs av {x}', safe: 'Skyddas av {x}', tag: 'Koncept' }, da: { on: 'Forbundet til {x}', by: 'Drevet af {x}', safe: 'Beskyttet af {x}', tag: 'Koncept' },
    tr: { on: 'Bağlı: {x}', by: 'Altyapı: {x}', safe: 'Koruma: {x}', tag: 'Konsept' }, ru: { on: 'Подключено к {x}', by: 'На базе {x}', safe: 'Под защитой {x}', tag: 'Концепция' },
    uk: { on: 'Підключено до {x}', by: 'На базі {x}', safe: 'Під захистом {x}', tag: 'Концепція' }, fa: { on: 'متصل به {x}', by: 'با پشتیبانی {x}', safe: 'محافظت‌شده با {x}', tag: 'طرح مفهومی' },
    ur: { on: '{x} سے منسلک', by: '{x} کی مدد سے', safe: '{x} سے محفوظ', tag: 'تصور' }, ckb: { on: 'بەستراوە بە {x}', by: 'بە پشتیوانیی {x}', safe: 'پارێزراوە بە {x}', tag: 'بیرۆکە' },
    ku: { on: 'Girêdayî {x}', by: 'Bi piştgiriya {x}', safe: 'Parastî bi {x}', tag: 'Konsept' }, hi: { on: '{x} से जुड़ा', by: '{x} द्वारा संचालित', safe: '{x} द्वारा सुरक्षित', tag: 'अवधारणा' },
    bn: { on: '{x}-এর সাথে সংযুক্ত', by: '{x} দ্বারা চালিত', safe: '{x} দ্বারা সুরক্ষিত', tag: 'ধারণা' }, id: { on: 'Terhubung ke {x}', by: 'Didukung oleh {x}', safe: 'Dilindungi oleh {x}', tag: 'Konsep' },
    vi: { on: 'Đã kết nối với {x}', by: 'Vận hành bởi {x}', safe: 'Bảo vệ bởi {x}', tag: 'Ý tưởng' }, th: { on: 'เชื่อมต่อกับ {x}', by: 'ขับเคลื่อนโดย {x}', safe: 'ปกป้องโดย {x}', tag: 'แนวคิด' },
    zh: { on: '已连接 {x}', by: '由 {x} 提供支持', safe: '受 {x} 保护', tag: '概念' }, ja: { on: '{x} に接続', by: '{x} を搭載', safe: '{x} で保護', tag: 'コンセプト' }, ko: { on: '{x}에 연결됨', by: '{x} 기반', safe: '{x}로 보호됨', tag: '콘셉트' }
  };
  const doc = document, P = PRODUCTS[product] || PRODUCTS.crti, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lang = () => { const l = (doc.documentElement.lang || 'en').toLowerCase().split('-')[0]; return T[l] ? l : 'en'; };
  const t = k => (T[lang()][k] ?? T.en[k]), full = () => !!T[lang()].lead;
  const say = (k, x) => t(k).replace('{x}', NAMES[x] || '');
  const allLive = () => Object.values(STATE).every(s => s === 'live');
  const TOWER = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M3 21V9H2V4h3v2h2V4h3v2h4V4h3v2h2V4h3v5h-1v12h-7v-4a2 2 0 0 0-4 0v4zM7 11v3h2v-3zm8 0v3h2v-3z"/></svg>';
  const CSS = `:host{all:initial;display:block;position:relative;z-index:1}*{box-sizing:border-box;margin:0}[hidden]{display:none!important}
.bar,.box{font:500 14px/1.35 "IBM Plex Sans","IBM Plex Sans Arabic",system-ui,sans-serif;color:#eef2f5}
.bar{display:flex;align-items:center;gap:8px 18px;width:100%;min-height:44px;padding:6px max(16px,env(safe-area-inset-left,0px));background:linear-gradient(90deg,#0a0c0f,#15130e);border:0;border-bottom:1px solid #a67c4388;cursor:pointer;text-align:start}
.bar:hover{background:linear-gradient(90deg,#11141a,#211c12)}.name{display:flex;align-items:center;gap:8px;color:#e2c48c;font:600 14px/1.2 Cinzel,Georgia,serif;white-space:nowrap}.name svg{flex:none}
.chips{display:flex;flex-wrap:wrap;gap:2px 16px;min-width:0;color:#c5ced6}.chips span::before{content:"";display:inline-block;width:8px;height:8px;border:1.5px solid ${P.color};border-radius:50%;margin-inline-end:6px}.live .chips span::before{background:${P.color}}
.tag{margin-inline-start:auto;border:1px solid #a67c43;border-radius:20px;padding:2px 10px;color:#e2c48c;white-space:nowrap;font-size:13px}
:focus-visible{outline:2px solid #e2c48c;outline-offset:-3px}@media(max-width:620px){.chips span:nth-child(n+2){display:none}.bar{gap:8px 12px;font-size:13px}.name b{display:none}}
dialog{margin:auto;width:min(560px,calc(100vw - 24px));max-height:min(86vh,760px);padding:0;border:1px solid #a67c43;border-radius:12px;background:#0d1014;overflow:auto}dialog::backdrop{background:#040507b3}
.box{padding:20px;font-weight:400;font-size:16px;line-height:1.5}.box h2{font:600 23px/1.2 Cinzel,Georgia,serif;color:#e2c48c}.top{display:flex;justify-content:space-between;gap:12px;align-items:start}.tl{color:#c5ced6;margin:4px 0 14px}
.box section{border-top:1px solid #2a3038;padding:13px 0}.box h3{font:600 16px/1.3 "IBM Plex Sans",system-ui,sans-serif;display:flex;justify-content:space-between;gap:12px;align-items:baseline}.box h3 i{font:500 13px/1.3 "IBM Plex Sans",system-ui,sans-serif;color:#e2c48c;white-space:nowrap}.box p{color:#c5ced6;margin-top:3px}.box .n{border-inline-start:3px solid ${P.color};padding-inline-start:12px;color:#eef2f5;margin:12px 0}
.apps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px;margin-top:9px}.apps a,.apps div{display:grid;min-height:52px;padding:9px 12px;border:1px solid #2a3038;border-inline-start:3px solid var(--c);border-radius:7px;color:#eef2f5;text-decoration:none;background:#14181d}.apps a:hover{border-color:var(--c)}.apps small{font-size:13px;color:#aeb8c1}
.x{flex:none;min-width:44px;min-height:44px;border:1px solid #3a424b;border-radius:7px;background:#14181d;color:#eef2f5;font:500 15px "IBM Plex Sans",system-ui,sans-serif;padding:8px 14px;cursor:pointer}`;
  let host, root;
  const chips = () => P.chips.map(c => `<span>${esc(c[1] ? say(c[0], c[1]) : t(c[0]))}</span>`).join('');
  const row = (h, x, k) => `<section><h3>${esc(t(h))}${k ? `<i>${esc(t(STATE[k] === 'live' ? 'live' : 'planned'))}</i>` : ''}</h3>${x}</section>`, p = s => `<p>${esc(s)}</p>`;
  const panel = () => `<div class="box" lang="${full() ? lang() : 'en'}" dir="${full() && lang() === 'ar' ? 'rtl' : 'ltr'}"><div class="top"><h2 dir="ltr">THE CITADEL™</h2><button class="x" type="button">${esc(t('close'))}</button></div><p class="tl"><span dir="ltr">${TAGLINE}</span></p>${p(t('lead'))}${P.note ? `<p class="n">${esc(t(P.note))}</p>` : ''}<br>
${row('hNet', p(t('tNet')) + p(t(navigator.onLine === false ? 'offline' : 'online')), 'network')}${row('hId', p(t('tId')), 'id')}${row('hDev', p(t(P.noLink ? 'tNoDev' : 'tDev')), P.noLink ? '' : 'link')}
${row('hApp', `<div class="apps">${Object.entries(PRODUCTS).map(([k, a]) => { const n = `<b>${esc(a.name)}</b><small>${esc(k === product ? t('here') : full() && lang() !== 'en' ? (a.open ? '' : t('priv')) : a.what + (a.open ? '' : '. ' + t('priv')))}</small>`; return k === product ? `<div style="--c:${a.color}" aria-current="page">${n}</div>` : `<a style="--c:${a.color}" href="${a.url}" target="_blank" rel="noopener">${n}</a>`; }).join('')}</div>`)}
${row('hPriv', p(t('tPriv')), 'shield')}${row('hNote', p(t('tNote')))}</div>`;
  function draw() {
    const was = root.querySelector('dialog'), open = was && was.open;
    root.innerHTML = `<style>${CSS}</style><button class="bar ${allLive() ? 'live' : ''}" type="button" aria-haspopup="dialog" dir="${doc.documentElement.dir || 'ltr'}"><span class="name">${TOWER}<b>The Citadel</b></span><span class="chips">${chips()}</span>${allLive() ? '' : `<span class="tag">${esc(t('tag'))}</span>`}</button><dialog aria-label="${NAMES.citadel}">${panel()}</dialog>`;
    const d = root.querySelector('dialog'), b = root.querySelector('.bar'); b.title = t('open');
    b.onclick = () => { d.innerHTML = panel(); bind(d); d.showModal(); };
    d.onclick = e => { if (e.target === d) d.close(); }; bind(d); if (open) d.showModal();
  }
  const bind = d => { d.querySelector('.x').onclick = () => d.close(); };
  function mount() {
    if (host || !doc.body) return; host = doc.createElement('div'); host.id = 'crti-citadel'; host.dataset.noi = '1'; root = host.attachShadow({ mode: 'open' });
    const at = me && me.dataset.before && doc.querySelector(me.dataset.before); at ? at.before(host) : doc.body.prepend(host); draw();
    new MutationObserver(draw).observe(doc.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  }
  window.CITADEL = { NAMES, TAGLINE, STATE, PRODUCTS, T, product, mount, open: () => root && root.querySelector('.bar').click() };
  if (!me || me.dataset.bar !== 'off') doc.readyState === 'loading' ? doc.addEventListener('DOMContentLoaded', mount) : mount();
})();
