/* Joins the Supabase files into one to paste: node scripts/setup-sql.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
const f = n => readFileSync(new URL(`../supabase/${n}.sql`, import.meta.url), 'utf8');
export const joined = () => '-- Everything crti.ca needs in Supabase, in one file. SQL Editor, New query, paste all of it, Run. It is safe to run again.\n-- Made by scripts/setup-sql.mjs from licences.sql, consultations.sql and citadel.sql. Change those, not this.\n\n' + ['licences', 'consultations', 'citadel'].map(f).join('\n');
if (process.argv[1]?.endsWith('setup-sql.mjs')) writeFileSync(new URL('../supabase/setup.sql', import.meta.url), joined());
