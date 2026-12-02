// Copies the local Supabase URL and secret key into .env.local (SUPABASE_LOCAL_*), creating the file
// from .env.example if needed. Leaves every other line, including SUPABASE_TARGET, untouched.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const out = execFileSync('npx', ['supabase', 'status', '-o', 'env'], { encoding: 'utf8' });
const status = Object.fromEntries(
  out
    .split('\n')
    .map((l) => l.match(/^([A-Z_]+)="?([^"]*)"?$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
);
const url = status.API_URL;
const key = status.SECRET_KEY || status.SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Could not read API_URL and SECRET_KEY from `supabase status`. Is the stack running?');
  process.exit(1);
}

const file = '.env.local';
if (!existsSync(file)) copyFileSync('.env.example', file);
let text = readFileSync(file, 'utf8');
for (const [name, value] of [
  ['SUPABASE_LOCAL_URL', url],
  ['SUPABASE_LOCAL_SECRET_KEY', key],
]) {
  const line = `${name}=${value}`;
  const re = new RegExp(`^${name}=.*$`, 'm');
  text = re.test(text) ? text.replace(re, line) : `${text.trimEnd()}\n${line}\n`;
}
writeFileSync(file, text);
console.log(`Local Supabase at ${url} → ${file}`);
