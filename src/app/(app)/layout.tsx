import { ProfileBar } from '@/components/ProfileBar';
import { PROFILES_ENABLED } from '@/lib/features';
import { requireProfile } from '@/server/session';

// Every screen except the profile picker needs an active profile (when profiles are on).
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!PROFILES_ENABLED) return children;
  const profile = await requireProfile();
  return (
    <>
      <ProfileBar profile={profile} />
      {children}
    </>
  );
}
