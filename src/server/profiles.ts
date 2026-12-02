import 'server-only';
import { z } from 'zod';
import { db } from './supabase';

export type Profile = { id: string; name: string };

export const profileName = z
  .string()
  .transform((s) => s.trim().replace(/\s+/g, ' '))
  .pipe(z.string().min(1, 'Escribe tu nombre.').max(30, 'El nombre es muy largo.'));

export async function listProfiles(): Promise<Profile[]> {
  const { data, error } = await db().from('profiles').select('id, name').order('created_at');
  if (error) throw error;
  return data;
}

export async function getProfile(id: string): Promise<Profile | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await db().from('profiles').select('id, name').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function createProfile(name: string): Promise<Profile> {
  const { data, error } = await db().from('profiles').insert({ name }).select('id, name').single();
  if (error) throw error;
  return data;
}

export async function deleteProfile(id: string): Promise<void> {
  const { error } = await db().from('profiles').delete().eq('id', id);
  if (error) throw error;
}
