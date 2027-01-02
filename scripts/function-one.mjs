/* Puts the server side of the site into one file that can be pasted into Supabase: node scripts/function-one.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
const f = n => readFileSync(new URL(`../supabase/functions/crti/${n}.js`, import.meta.url), 'utf8').replace(/^import .*\n/gm, '').replace(/^export /gm, '');
export const one = () => '// @ts-nocheck\n// The server side of crti.ca in one file. Supabase, Edge Functions, name it: crti. Turn "Verify JWT" off.\n// Made by scripts/function-one.mjs from cart.js, match.js and main.js. Change those, not this.\n\n' + ['cart', 'match', 'main'].map(f).join('\n') + '\nDeno.serve(serve(k => Deno.env.get(k), fetch));\n';
if (process.argv[1]?.endsWith('function-one.mjs')) writeFileSync(new URL('../supabase/functions/crti/index.ts', import.meta.url), one());
