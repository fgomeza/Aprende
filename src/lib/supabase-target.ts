// Which Supabase the server talks to. Set SUPABASE_TARGET in .env.local:
//   local → the Docker stack from `npm run db:start` (SUPABASE_LOCAL_*, written by that script)
//   cloud → the hosted project (SUPABASE_CLOUD_*)
// No 'server-only' here so Playwright and Vitest can use it too; it holds no secrets itself.

export type SupabaseTarget = 'local' | 'cloud';
export type SupabaseConfig = { target: SupabaseTarget; url: string; key: string };

type Env = Record<string, string | undefined>;

export function resolveSupabase(env: Env = process.env): SupabaseConfig {
  const target = (env.SUPABASE_TARGET ?? 'local').trim();
  if (target !== 'local' && target !== 'cloud') {
    throw new Error(`SUPABASE_TARGET must be "local" or "cloud", not "${target}"`);
  }
  const prefix = target === 'local' ? 'SUPABASE_LOCAL' : 'SUPABASE_CLOUD';
  const url = env[`${prefix}_URL`]?.trim();
  const key = env[`${prefix}_SECRET_KEY`]?.trim();
  if (!url || !key) {
    const hint =
      target === 'local' ? 'Run `npm run db:start`.' : 'Fill them in .env.local (see .env.example).';
    throw new Error(`Missing ${prefix}_URL or ${prefix}_SECRET_KEY for SUPABASE_TARGET=${target}. ${hint}`);
  }
  return { target, url, key };
}

// True for the Docker stack. Tests refuse to touch anything else.
export function isLocalUrl(url: string): boolean {
  try {
    return ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(url).hostname);
  } catch {
    return false;
  }
}
