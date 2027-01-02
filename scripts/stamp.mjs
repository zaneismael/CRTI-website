/* Refreshes the ?v= marks in every page, so browsers fetch a file again after it changes. Run: node scripts/stamp.mjs */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { execSync } from 'node:child_process'; import { dirname, join } from 'node:path';
const root = new URL('..', import.meta.url).pathname;
for (const f of execSync('git ls-files -co --exclude-standard "*.html" "*.js"', { cwd: root, encoding: 'utf8' }).trim().split('\n')) {
  if (!existsSync(join(root, f))) continue; const s = readFileSync(join(root, f), 'utf8'), n = s.replace(/([\w./-]+\.(?:js|css))\?v=([0-9a-f]{8})/g, (m, p) => { const at = [join(root, dirname(f), p), join(root, p)].find(existsSync); return at ? `${p}?v=${createHash('sha1').update(readFileSync(at)).digest('hex').slice(0, 8)}` : m; });
  if (n !== s) { writeFileSync(join(root, f), n); console.log('stamped', f); }
}
