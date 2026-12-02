import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { PROFILES_ENABLED } from '@/lib/features';
import { ProfilePicker } from '@/components/ProfilePicker';
import { Screen } from '@/components/ui/Screen';
import { listProfiles } from '@/server/profiles';

export const metadata: Metadata = { title: '¿Quién eres?' };

export default async function PerfilesPage() {
  if (!PROFILES_ENABLED) redirect('/');
  await connection(); // the list changes: render per request, never at build time
  const profiles = await listProfiles();
  return (
    <Screen kind="perfiles">
      <ProfilePicker profiles={profiles} />
    </Screen>
  );
}
