/* Invented sample material for a fictional builder. Not regulations, not advice. */
(function (root, d) { if (typeof module === 'object' && module.exports) module.exports = d; else root.SAMPLES = d; })(typeof self !== 'undefined' ? self : this, {
  docs: [
    { id: 'site', title: 'Site handbook (sample)', cloud: true, text: `# Working hours
The site opens at 7:00 and closes at 17:30, Monday to Friday. Saturday work needs written approval from the site manager by Thursday noon. No work takes place on Sundays.

# Deliveries
Deliveries are accepted between 7:30 and 11:00 only. The foreman must be told 24 hours before any concrete pour. Drivers report to the gate and wait for a spotter before reversing.

# Tools and equipment
Every power tool is inspected on the first Monday of the month. A tool with a damaged cord gets a red tag and goes to the locked cage. Only the equipment lead, Karim, can remove a red tag.

# Visitors
Visitors sign in at the site office and wear a green vest. A visitor must be escorted at all times. Photographs need permission from the site manager.` },
    { id: 'quote', title: 'Quoting rules (sample)', cloud: false, text: `# Margins
Standard renovation quotes carry a 22 percent margin. Repeat clients get 18 percent. Any margin below 15 percent needs the owner's signature.

# Quote validity
A written quote is valid for 30 days. Lumber prices are locked for 14 days only, because the supplier changes its list twice a month.

# Payment schedule
Clients pay 10 percent on signing, 40 percent when framing is complete, 40 percent at drywall and 10 percent after the final walkthrough.

# Change orders
A change order must be signed before the extra work starts. Changes under 500 dollars can be approved by text message, and the message is saved to the job folder.` },
    { id: 'ar', title: 'دليل الموقع بالعربية (مثال)', cloud: false, text: `# ساعات العمل
يفتح الموقع الساعة 7:00 ويغلق الساعة 17:30 من الاثنين إلى الجمعة. يحتاج العمل يوم السبت إلى موافقة خطية من مدير الموقع.

# معدات السلامة
الخوذة والحذاء الواقي إلزاميان في كل مناطق الموقع. تتوفر الخوذ الإضافية في مكتب الموقع. يجب الإبلاغ عن أي إصابة خلال ساعة واحدة.` }
  ],
  assistants: [
    { id: 'foreman', name: 'Site Foreman', instructions: 'Help the crew with site rules. Keep answers short and practical.', tone: 'plain', engine: 'extract', docs: ['site', 'ar'], flow: [{ t: 'retrieve', k: 4 }, { t: 'gate', min: 45 }, { t: 'answer' }, { t: 'check', strict: false }] },
    { id: 'estimator', name: 'Quote Assistant', instructions: 'Help the office prepare quotes that follow the company rules. Point out when the owner must sign.', tone: 'precise', engine: 'extract', docs: ['quote'], flow: [{ t: 'retrieve', k: 3 }, { t: 'gate', min: 50 }, { t: 'answer' }, { t: 'check', strict: true }] }
  ],
  tests: {
    foreman: [
      { q: 'When are deliveries accepted?', expect: '7:30' },
      { q: 'How much notice does the foreman need before a concrete pour?', expect: '24 hours' },
      { q: 'Who can remove a red tag?', expect: 'Karim' },
      { q: 'What colour vest do visitors wear?', expect: 'green' },
      { q: 'متى يجب الإبلاغ عن الإصابة؟', expect: 'ساعة واحدة' },
      { q: 'What is the crane operator paid per hour?', expect: 'REFUSE' },
      { q: 'What is the wifi password?', expect: 'REFUSE' }
    ],
    estimator: [
      { q: 'What margin do repeat clients get?', expect: '18 percent' },
      { q: 'How long are lumber prices locked?', expect: '14 days' },
      { q: 'When must a change order be signed?', expect: 'before the extra work' },
      { q: 'Can we offer financing to clients?', expect: 'REFUSE' }
    ]
  },
  jsonl: `{"messages":[{"role":"user","content":"Rewrite for a client: drywall late, supplier issue, back Tuesday"},{"role":"assistant","content":"Your drywall delivery has been delayed by our supplier. We expect to be back on site Tuesday and will confirm the day before."}]}
{"messages":[{"role":"user","content":"Rewrite for a client: tile cracked, replacing it, no charge"},{"role":"assistant","content":"One tile cracked during installation. We are replacing it at no cost to you."}]}
{"messages":[{"role":"user","content":"Rewrite for a client: inspection moved to Friday"},{"role":"assistant","content":"Your inspection has moved to Friday. Nothing is needed from you."}]}
{"messages":[{"role":"user","content":"Client email is sam@example.com, tell him paint is done"},{"role":"assistant","content":"The painting is finished and ready for your walkthrough."}]}
{"messages":[{"role":"user","content":"Rewrite for a client: permit approved"}]}`
});
