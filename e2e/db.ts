import { createClient } from '@supabase/supabase-js';
import { isLocalUrl, resolveSupabase } from '../src/lib/supabase-target';

// Direct access to the local stack, for cleaning up what a test created. playwright.config.ts has
// already forced SUPABASE_TARGET=local; the URL check is a second guard.
export function testDb() {
  const { url, key } = resolveSupabase({ ...process.env, SUPABASE_TARGET: 'local' });
  if (!isLocalUrl(url)) throw new Error(`Tests must use local Supabase, got ${url}`);
  return createClient(url, key, { auth: { persistSession: false } });
}

// Short unique name (max 30 chars) so parallel tests and reruns never collide.
export function uniqueName(prefix = 'e2e') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
