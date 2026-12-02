import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { resolveSupabase } from '@/lib/supabase-target';
import type { Database } from './database.types';

let client: SupabaseClient<Database> | null = null;

// Service client: bypasses RLS, so it must never reach the browser ('server-only' enforces that).
export function db(): SupabaseClient<Database> {
  if (client) return client;
  const { url, key } = resolveSupabase();
  client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
