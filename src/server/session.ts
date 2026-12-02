import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { PROFILE_COOKIE } from '@/lib/constants';
import { getProfile, type Profile } from './profiles';

// The active profile. Not authentication: anyone on the device can switch profiles.
export async function currentProfile(): Promise<Profile | null> {
  const id = (await cookies()).get(PROFILE_COOKIE)?.value;
  return id ? getProfile(id) : null;
}

// For pages that need a profile: sends the child to the picker when there is none.
export async function requireProfile(): Promise<Profile> {
  const p = await currentProfile();
  if (!p) redirect('/perfiles');
  return p;
}

export async function setProfileCookie(id: string): Promise<void> {
  (await cookies()).set(PROFILE_COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function clearProfileCookie(): Promise<void> {
  (await cookies()).delete(PROFILE_COOKIE);
}
