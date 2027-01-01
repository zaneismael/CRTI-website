/* Run before each push: node stamp.mjs. It marks every script and style with a code made from its content, so a browser never shows an old copy beside a new page. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { dirname, join } from 'node:path';
for (const page of ['index.html', 'apps/remora/index.html', 'apps/remora/corals.html', 'apps/draco/index.html', 'apps/draco/marsh.html', 'apps/ravenforge/index.html']) {
  const s = readFileSync(page, 'utf8'), d = dirname(page), n = s.replace(/(<script[^>]*?src="|<link[^>]*?rel="stylesheet"[^>]*?href=")([^":?]+\.(?:js|css))(?:\?v=\w+)?"/g, (m, a, f) => existsSync(join(d, f)) ? `${a}${f}?v=${createHash('sha1').update(readFileSync(join(d, f))).digest('hex').slice(0, 8)}"` : m);
  if (n !== s) writeFileSync(page, n);
}
