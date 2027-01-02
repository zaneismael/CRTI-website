# CRTI-website

The website of Citadel Raven Technologies Inc. (CRTI). All rights reserved.

The live site is https://claude.ai/artifact/ArN4NTUizySqcnTSyntXsg. The first upload here was an exact copy of its version `1798670627-c09e` (30 December 2026).
The species detection below was added after that, and is **not on the live site yet**.

## Run it

There is no build step. The pages load modules, so open them through a local server:

```
npx serve .
```

`npm test` checks the detection rules. It needs Node 22.13 or newer.

## What needs Claude

Outside Claude the pages and 3D demos load, but features that use Claude's sign-in, shared data or AI do not work.
Pushing to this repository does not change the live site.

## Where things are

- `index.html`: the site. `redesign.js` and `redesign.css`: its current look.
- `dive/`: REMORA for Divers. A concept: every reading and every species identification is simulated.
- `dive/vision.js`: checks what a camera model reports and decides when a name may be shown. **No species model exists yet**, so the demo uses a pretend camera. The message format is at the top of the file.
- `dive/hardware.js`: the connection to a test board. Open the site with `?bench#divers` to see the connect buttons. Bench use on dry land only.
- `store.js`, `shop.js`, `payroom.js`: the store.
- `img/`, `art/`, `tex/`: pictures and textures.

- `pay.js`: Stripe payment links. `auth.js`: sign-in. Both hold public values only, never a secret key.
- `intranet-plan.js`: the private intranet questions and prices.

- `made.js`: a page for each profession, for ads. `for/` holds their short addresses, such as `crti.ca/for/mechanic`. After changing a profession, run `node scripts/ad-pages.mjs`.
- `nursery.js`: breeding on request, and the fish farm kit. `exchange.js`: what a record could be worth, by profession.
- `citadel-app/core.js`: every profession, device and program, in one list. `compliance.js`: what each product must pass.
- `store.js`: the shop and the cart. Ready hardware and beta hardware are kept apart. DiveBot is sold only as a tester place, by refundable deposit.
- `showtank.js`, `colossus-biz.js` and `supabase/consultations.sql`: the REMORA Colossus showpiece aquarium, its savings sum and the consultation form. Run the SQL once in Supabase and the form starts sending by itself.
- `citnetwork.js`, `account.js` and `supabase/citadel.sql`: The Citadel network and the account menu. Paste `supabase/setup.sql` into Supabase once and the network, the licence page and the consultation form all open by themselves. After changing one of the SQL files, run `node scripts/setup-sql.mjs`. What to do for each connection, report, licence and doctor’s case is written at the top of `citadel.sql`. `citexamples.js` holds the invented examples people see before they sign in. After changing any script, run `node scripts/stamp.mjs`.
- `licence.js` and `supabase/licences.sql`: professionals send a copy of their licence. Files go to a private Supabase folder, never to this repository. Run the SQL once in Supabase and the page opens by itself.
- `supabase/functions/crti/`: the server side, one function. Shop checkout for every product, AI matching, and paying for a connection. Paste `index.ts` into Supabase as a function named `crti` with Verify JWT off, then set its secrets, which are listed at the top of `main.js`. After a change, run `node scripts/function-one.mjs`.
- `ravens.js`: the raven globe, shared by the site and the Citadel Raven app.
- `twin.js`, `twinplan.js`: the 3D tank and habitat. Hardware figures are estimates, and fish photos stay on the visitor's device.

## Hardware and software
- `apps/remora/connect.js` and `apps/draco/connect.js` (keep them the same) hold what comes in each box. Choosing a box on the Hardware page shows only the readings its sensors can make.
- `dive/sensors.js` lists every dive reading, and `RANGE` in `dive/hardware.js` must have the same ones.
- `test/boxes.test.js` fails if the shop, the apps and the dive link stop agreeing. Wiring and part numbers stay out of this repository.

## Apps on this site
- `apps/ravenforge`, `apps/remora` and `apps/draco` are the full apps. REMORA Corals is `apps/remora/corals.html` and DRACO Marsh is `apps/draco/marsh.html`. After a change to an app's `index.html`, make the same change in those two files.
- `apps/install.js` adds the Install button for phones and computers. Add `?install` to an app's address to open its panel straight away. Each app's `sw.js` lets it open without internet after the first visit.
- `rfpage.js` is the RavenForge page: a short demonstration, then a handover to the app.
- `apps/remora/corals3d.js` and `reef3d.js`: the coral app's 3D. Every coral is built in code from how that genus grows, with a lighter build for phones. `apps/remora/img/coral/` holds the list pictures, rendered from the same models.
- `clipdata.js`, `clip3d.js`, `clipapp.js`: the clip-on tutorial, used by the website and the REMORA app. The words for every piece live only in `clipdata.js`, which the hand guide reads too.
- `hand-guide.html`: the guide that goes in the REMORA box. Its PDF is `img/REMORA-hand-guide.pdf`: after a change, print the page to PDF again (letter, with backgrounds). Pictures in `img/clip/` are rendered from `clip3d.js`.
- `sources.js`: the public library for each niche. Every entry was opened and checked. Sources CRTI adds go in the `citadel_sources` table instead, and member posts stay in `citadel_records`, so the tiers never mix.
