import { leaveProfileAction } from '@/server/actions';
import type { Profile } from '@/server/profiles';

export function ProfileBar({ profile }: { profile: Profile }) {
  return (
    <form action={leaveProfileAction} className="profile-bar">
      <span>
        <span aria-hidden="true">🙂 </span>
        {profile.name}
      </span>
      <button type="submit" className="big plain">
        Cambiar de perfil
      </button>
    </form>
  );
}
