'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createProfile, getProfile, profileName } from './profiles';
import { clearProfileCookie, setProfileCookie } from './session';

export type CreateProfileState = { error?: string; name?: string };

export async function createProfileAction(
  _prev: CreateProfileState,
  form: FormData,
): Promise<CreateProfileState> {
  const raw = String(form.get('name') ?? '');
  const parsed = profileName.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Nombre no válido.', name: raw };
  const p = await createProfile(parsed.data);
  await setProfileCookie(p.id);
  redirect('/');
}

export async function selectProfileAction(id: string): Promise<void> {
  if (!z.uuid().safeParse(id).success) redirect('/perfiles');
  const p = await getProfile(id);
  if (!p) redirect('/perfiles');
  await setProfileCookie(p.id);
  redirect('/');
}

export async function leaveProfileAction(): Promise<void> {
  await clearProfileCookie();
  redirect('/perfiles');
}
