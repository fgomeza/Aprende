'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { reload } from '@/lib/reload';

// Silent updates. Installed to the home screen, the app is paused rather than restarted, so it can
// run an old version for days. Each time it comes back to the foreground it asks which build is
// deployed; if it is a new one, it reloads on the home screen, never in the middle of an activity.
export function UpdateRoot() {
  const path = usePathname();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      fetch('/version.json', { cache: 'no-store' })
        .then((r) => r.json())
        .then((v: { build?: unknown }) => {
          if (typeof v.build === 'string' && v.build !== process.env.APP_BUILD_ID) setPending(true);
        })
        .catch(() => {}); // Offline or a bad answer: keep the running version.
    };
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);

  useEffect(() => {
    if (pending && path === '/') reload();
  }, [pending, path]);

  return null;
}
