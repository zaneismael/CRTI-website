# CRTI-website

The website of Citadel Raven Technologies Inc. (CRTI). Private and confidential.

This is an exact copy of the live site, version `1798670627-c09e`, last updated 30 December 2026:
https://claude.ai/artifact/ArN4NTUizySqcnTSyntXsg

## Run it

There is no build step. The pages load modules, so open them through a local server:

```
npx serve .
```

## What needs Claude

Outside Claude the pages and 3D demos load, but features that use Claude's sign-in, shared data or AI do not work.
Pushing to this repository does not change the live site.

## Where things are

- `index.html`: the site. `redesign.js` and `redesign.css`: its current look.
- `dive/`: REMORA for Divers. A concept: every reading and every species identification is simulated.
- `store.js`, `shop.js`, `payroom.js`: the store.
- `img/`, `art/`, `tex/`: pictures and textures.

The store server, tests and other products are in `citadel-raven-projects`.
