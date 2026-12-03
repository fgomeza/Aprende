'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { reload } from '@/lib/reload';
import { UPDATE_CHECK_EVENT } from '@/lib/update';

// Silent updates. Installed to the home screen, the app is paused rather than restarted, so it can
// run an old version for days. Each time it comes back to the foreground it asks which build is
// deployed; if it is a new one, it reloads on the home screen, never in the middle of an activity.
// A screen can also ask for a check now (requestUpdateCheck), as Racha does after an idle timeout.
export function UpdateRoot() {
  const path = usePathname();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const fetchBuild = () => {
      fetch('/version.json', { cache: 'no-store' })
        .then((r) => r.json())
        .then((v: { build?: unknown }) => {
          if (typeof v.build === 'string' && v.build !== process.env.APP_BUILD_ID) setPending(true);
        })
        .catch(() => {}); // Offline or a bad answer: keep the running version.
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchBuild();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener(UPDATE_CHECK_EVENT, fetchBuild);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener(UPDATE_CHECK_EVENT, fetchBuild);
    };
  }, []);

  useEffect(() => {
    if (pending && path === '/') reload();
  }, [pending, path]);

  return null;
}
